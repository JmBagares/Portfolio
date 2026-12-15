// Measures the loudness of the crate records for src/data/levels.js, the trace
// on the turntable screen. Run it again after changing a record's audio file:
//
//   node scripts/measure-levels.mjs . <outDir> <port>
//
// then copy <outDir>/levels.generated.js over src/data/levels.js. Keep FILES
// below in step with src/data/records.js; a record missing from levels.js shows
// a flat trace. Needs Google Chrome (set CHROME_PATH if it is not in the
// default Windows location).
//
// Serves the MP3s (and a blank page) from <repo>/src/assets/songs with a tiny
// http server on <port>, starts headless Chrome (muted, DevTools on <port>+1,
// its own profile in <outDir>), and in the page fetches each file, decodes it
// with an OfflineAudioContext (decoding plays nothing), mixes it to mono and
// takes the RMS of 160 equal slices of the whole length. The records are
// normalised against the single loudest slice of all of them. Writes
// <outDir>/levels.generated.js and <outDir>/measure-levels.log, and always
// stops Chrome and the server.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

const [repo, outDir, portArg] = process.argv.slice(2)
if (!repo || !outDir || !portArg) {
  console.error('usage: node measure-levels.mjs <repo> <outDir> <port>')
  process.exit(2)
}
const port = Number(portArg)
const chromePort = port + 1
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
mkdirSync(outDir, { recursive: true })

// The record ids and files, in the order of src/data/records.js.
const FILES = {
  'happiness': 'see-you-again.mp3',
  'missin-you-crazy': 'nobody-knows.mp3',
  'hip-hop-mix': 'write-this-down.mp3',
  'doomsday': 'doomsday.mp3',
  'di-sunog': 'di-sunog.mp3',
  'corduroy-dreams': 'corduroy-dreams.mp3',
  'kapanganakan': 'kapanganakan.mp3',
  'mad-technology': 'mad-technology.mp3',
}
const SLICES = 160

const log = []
const note = (line) => { log.push(line); console.log(line) }

const server = createServer((req, res) => {
  const name = decodeURIComponent((req.url || '/').split('?')[0].replace(/^\/songs\//, ''))
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' })
    res.end('<!doctype html><title>levels</title>')
    return
  }
  if (!Object.values(FILES).includes(name)) {
    res.writeHead(404)
    res.end()
    return
  }
  res.writeHead(200, { 'Content-Type': 'audio/mpeg' })
  res.end(readFileSync(`${repo}/src/assets/songs/${name}`))
})
await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve))

const chrome = spawn(chromePath, [
  '--headless=new', '--mute-audio', '--disable-gpu',
  `--user-data-dir=${outDir}/measure-chrome-profile`, `--remote-debugging-port=${chromePort}`, 'about:blank',
], { stdio: 'ignore' })
const stopAll = () => {
  try { chrome.kill() } catch { /* already gone */ }
  try { server.close() } catch { /* already closed */ }
}
process.on('exit', stopAll)
process.on('uncaughtException', (error) => { console.error(error); stopAll(); process.exit(1) })
process.on('unhandledRejection', (error) => { console.error(error); stopAll(); process.exit(1) })

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${chromePort}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' })
      if (res.ok) return (await res.json()).webSocketDebuggerUrl
    } catch { /* not up yet */ }
    await sleep(250)
  }
  throw new Error('Chrome did not start')
}

const ws = new WebSocket(await connect())
await new Promise((resolve) => ws.addEventListener('open', resolve))
let id = 0
const pending = new Map()
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
})
const send = (method, params = {}) => new Promise((resolve) => {
  const callId = ++id
  pending.set(callId, resolve)
  ws.send(JSON.stringify({ id: callId, method, params }))
})

await send('Page.enable')
await send('Page.navigate', { url: `http://127.0.0.1:${port}/` })
await sleep(800)

const MEASURE = `(async () => {
  const files = ${JSON.stringify(FILES)}
  const slices = ${SLICES}
  const out = {}
  for (const [recordId, name] of Object.entries(files)) {
    const bytes = await (await fetch('/songs/' + encodeURIComponent(name))).arrayBuffer()
    // decodeAudioData detaches the buffer, so its size is read first.
    const size = bytes.byteLength
    // An offline context only decodes here; it is never started, so nothing plays.
    const context = new OfflineAudioContext(1, 1, 44100)
    const buffer = await context.decodeAudioData(bytes)
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c))
    const length = buffer.length
    const rms = []
    for (let i = 0; i < slices; i++) {
      const start = Math.floor((i * length) / slices)
      const end = Math.floor(((i + 1) * length) / slices)
      let sum = 0
      for (let s = start; s < end; s++) {
        let mono = 0
        for (const data of channels) mono += data[s]
        mono /= channels.length
        sum += mono * mono
      }
      rms.push(Math.sqrt(sum / Math.max(1, end - start)))
    }
    out[recordId] = { file: name, bytes: size, sampleRate: buffer.sampleRate, channels: buffer.numberOfChannels, samples: length, duration: buffer.duration, rms }
  }
  return out
})()`

const res = await send('Runtime.evaluate', { expression: MEASURE, returnByValue: true, awaitPromise: true })
if (res.result?.exceptionDetails) throw new Error('page script failed: ' + JSON.stringify(res.result.exceptionDetails).slice(0, 800))
const measured = res.result.result.value

const loudest = Math.max(...Object.values(measured).flatMap((record) => record.rms))
note(`Measured ${new Date().toISOString()} in headless Chrome (muted) with OfflineAudioContext.decodeAudioData at 44.1 kHz.`)
note(`Loudest slice of all the records (raw RMS, full scale 1): ${loudest.toFixed(5)}`)

const levels = {}
for (const [recordId, record] of Object.entries(measured)) {
  const points = record.rms.map((value) => Math.round((value / loudest) * 1000) / 1000)
  levels[recordId] = { duration: Math.round(record.duration * 10) / 10, points }
  const sorted = [...points].sort((a, b) => a - b)
  note(`${recordId}: "${record.file}", ${record.bytes} bytes, ${record.channels} channel(s), ${record.samples} samples, ${record.duration.toFixed(3)} s; ` +
    `${points.length} slices of ${(record.duration / SLICES).toFixed(3)} s; normalised min ${sorted[0]}, median ${sorted[Math.floor(sorted.length / 2)]}, max ${sorted.at(-1)}; raw max RMS ${Math.max(...record.rms).toFixed(5)}`)
}

const lines = [
  '// Loudness of each record over its length: the RMS of 160 equal slices of the decoded audio,',
  '// measured from the files in src/assets/songs with a one-off script (headless Chrome, muted:',
  '// OfflineAudioContext.decodeAudioData at 44.1 kHz, channels mixed to mono), normalised to the',
  '// loudest slice of all the records. Durations are the decoded lengths in seconds.',
  'export const LEVELS = {',
]
for (const [recordId, record] of Object.entries(levels)) {
  lines.push(`  '${recordId}': {`)
  lines.push(`    duration: ${record.duration},`)
  lines.push('    points: [')
  for (let i = 0; i < record.points.length; i += 10) {
    lines.push('      ' + record.points.slice(i, i + 10).join(', ') + ',')
  }
  lines.push('    ],')
  lines.push('  },')
}
lines.push('}')
writeFileSync(`${outDir}/levels.generated.js`, lines.join('\r\n') + '\r\n')
writeFileSync(`${outDir}/measure-levels.log`, log.join('\n') + '\n')
note(`Wrote ${outDir}/levels.generated.js`)

ws.close()
stopAll()
await sleep(300)
process.exit(0)
