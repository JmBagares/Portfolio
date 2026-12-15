// Normalises the record audio once, offline, so every record plays at the same
// loudness in every browser (iOS ignores audio.volume, so it cannot be done at
// run time):
//
//   node scripts/normalize-audio.mjs <inDir> <outDir> [--limiter <id>]... [--only <id>]...
//                                    [--verify-only] [--jobs <n>] [--json <file>]
//
// Reads each source in TRACKS from <inDir> (never changes it) and writes
// <outDir>/<out>: two-pass ffmpeg loudnorm to -14 LUFS integrated, -1.5 dBTP
// true peak, LRA 20, then 44.1 kHz stereo constant-bitrate MP3 (160 kbps; the
// 13-minute mix 128 kbps) with every tag stripped. loudnorm applies one gain to
// the whole file ("linear") unless that gain would push the true peak over
// -1.5 dBTP; then it falls back to its "dynamic" mode, a slow automatic gain
// with a limiter. The log shows each file's normalization_type.
//
// LAME at these bitrates decodes about 0.4 dB quieter than its input (a plain
// sine loses as much; at 320 kbps nothing), so the files measure about -14.4
// LUFS. That is left alone on purpose: every record loses about the same, so
// they still match, and aiming 0.4 dB higher pushed encoded peaks over -1.0.
// If an encoded true peak does land over -1.0 dBTP, the ceiling (loudnorm's TP
// or the limiter's) is lowered by the excess plus 0.2 dB and the record is
// rendered again, up to 3 renders.
//
//   --limiter <id>  for that record, one static gain plus a -1.5 dBFS lookahead
//                   limiter instead of loudnorm (for when the dynamic mode sounds
//                   pumped). The limiter runs at 4x the output rate so it also
//                   catches peaks between samples. Repeatable. TRACKS marks the
//                   records that always get it (limiter: true): loudnorm's dynamic
//                   mode flattened their loudness range. Remove the mark to go
//                   back to loudnorm.
//   --only <id>     process only these records. Repeatable.
//   --verify-only   encode nothing; verify the files already in <outDir>.
//   --jobs <n>      records processed at once (default: up to 4).
//   --json <file>   also write every measurement to <file>.
// <id> is a theme id from TRACKS or an output name without .mp3.
//
// Every run ends with a verify pass: integrated loudness within -14 +/- 0.5 LUFS
// and true peak at or below -1.0 dBTP (ebur128, peak=true), duration within
// 0.1 s of the source, a decode with no error (ffmpeg -v error), one 44.1 kHz
// stereo MP3 stream at the set bitrate with a constant-bitrate ("Info") header,
// and no ID3 tag. Exits 1 if any record fails. Needs ffmpeg and ffprobe on PATH.
import { spawn } from 'node:child_process'
import { closeSync, existsSync, mkdirSync, openSync, readSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join, resolve } from 'node:path'

// Crate order. id is the record's theme id; source is the file as it came; out
// is the clean name the site imports.
const TRACKS = [
  { id: 'happiness', out: 'see-you-again.mp3', source: 'SEE YOU AGAIN featuring Kali Uchis.mp3' },
  { id: 'missin-you-crazy', out: 'nobody-knows.mp3', source: 'Russ - Nobody Knows (Official Audio).mp3' },
  { id: 'hip-hop-mix', out: 'write-this-down.mp3', source: 'write_this_down.mp3', kbps: 128, limiter: true },
  { id: 'doomsday', out: 'doomsday.mp3', source: 'vidssave.com MF DOOM - Doomsday (feat. Pebbles The Invisible Girl) [Official Audio] 128KBPS.mp3' },
  { id: 'di-sunog', out: 'di-sunog.mp3', source: 'Di_Sunog.mp3' },
  { id: 'corduroy-dreams', out: 'corduroy-dreams.mp3', source: 'Rex_Orange_County_-_Corduroy_Dreams_Official_Audio.mp3', limiter: true },
  { id: 'kapanganakan', out: 'kapanganakan.mp3', source: 'vidssave.com Kapanganakan 48KBPS.mp3' },
  { id: 'mad-technology', out: 'mad-technology.mp3', source: 'Czarface_Meets_Frankie_Pulitzer_-_Mad_Technology_feat_Method_Man_Official_Music.mp3' },
]
const TARGET = { I: -14, TP: -1.5, LRA: 20 }
const VERIFY = { I: 0.5, TP: -1.0, seconds: 0.1 }
const RENDERS = 3
const PEAK_STEP = 0.2
const RATE = 44100
const KBPS = 160
const LIMIT = -1.5 // the --limiter ceiling in dBFS (alimiter limit=0.84)

const USAGE = 'usage: node normalize-audio.mjs <inDir> <outDir> [--limiter <id>]... [--only <id>]... [--verify-only] [--jobs <n>] [--json <file>]'
const fail = (message) => {
  console.error(`${message}\n${USAGE}`)
  process.exit(2)
}
const trackId = (name) => {
  const track = TRACKS.find((t) => name && (t.id === name || t.out === name || t.out === `${name}.mp3`))
  if (!track) fail(`unknown record "${name}"; ids: ${TRACKS.map((t) => t.id).join(', ')}`)
  return track.id
}

const args = process.argv.slice(2)
const dirs = []
const limited = new Set(TRACKS.filter((t) => t.limiter).map((t) => t.id))
const only = new Set()
let verifyOnly = false
let jobs = Math.min(4, availableParallelism())
let jsonPath = null
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--limiter') limited.add(trackId(args[++i]))
  else if (arg === '--only') only.add(trackId(args[++i]))
  else if (arg === '--verify-only') verifyOnly = true
  else if (arg === '--jobs') jobs = Math.max(1, Number.parseInt(args[++i], 10) || 1)
  else if (arg === '--json') jsonPath = args[++i]
  else if (arg.startsWith('--')) fail(`unknown option ${arg}`)
  else dirs.push(resolve(arg))
}
if (dirs.length !== 2) fail('give an input folder and an output folder')
const [inDir, outDir] = dirs
if (inDir === outDir) fail('the output folder must not be the input folder')
const tracks = TRACKS.filter((t) => only.size === 0 || only.has(t.id))

const children = new Set()
process.on('SIGINT', () => {
  for (const child of children) child.kill()
  process.exit(130)
})

function run(command, commandArgs) {
  return new Promise((done, reject) => {
    const child = spawn(command, commandArgs, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
    children.add(child)
    const out = []
    const err = []
    child.stdout.on('data', (chunk) => out.push(chunk))
    child.stderr.on('data', (chunk) => err.push(chunk))
    child.on('error', (error) => {
      children.delete(child)
      reject(error)
    })
    child.on('close', (code) => {
      children.delete(child)
      const stdout = Buffer.concat(out).toString()
      const stderr = Buffer.concat(err).toString()
      if (code === 0) done({ stdout, stderr })
      else reject(new Error(`${command} exited with code ${code}: ${stderr.trim().split('\n').slice(-3).join(' | ')}`))
    })
  })
}

// Runs task over items, at most `size` at a time; results keep the items' order.
async function pool(items, size, task) {
  const results = []
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker))
  return results
}

const buildconf = await run('ffmpeg', ['-hide_banner', '-buildconf'])
const soxr = `${buildconf.stdout}${buildconf.stderr}`.includes('--enable-libsoxr')
const resample = (rate) => `aresample=${rate}${soxr ? ':resampler=soxr:precision=28' : ''}`

const input = (file) => ['-hide_banner', '-nostats', '-y', '-i', file, '-map', '0:a:0']
const encodeTo = (file, kbps) => [
  '-map_metadata', '-1', '-ar', String(RATE), '-ac', '2',
  '-c:a', 'libmp3lame', '-b:a', `${kbps}k`, '-compression_level', '2',
  '-id3v2_version', '0', '-write_id3v1', '0', '-write_xing', '1', '-f', 'mp3', file,
]

// loudnorm prints its stats as JSON after its own log prefix, at the end of the run.
function loudnormStats(stderr) {
  const start = stderr.indexOf('{', stderr.lastIndexOf('[Parsed_loudnorm'))
  return JSON.parse(stderr.slice(start, stderr.indexOf('}', start) + 1))
}

async function loudnormPass1(file) {
  const filter = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}:print_format=json`
  const { stderr } = await run('ffmpeg', [...input(file), '-af', filter, '-f', 'null', '-'])
  return loudnormStats(stderr)
}

const loudnormPass2 = (m, aim) => `loudnorm=I=${aim.I.toFixed(2)}:TP=${aim.TP.toFixed(2)}:LRA=${TARGET.LRA}` +
  `:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}` +
  `:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json`

const limiterChain = ({ gain, limit }) => [
  `volume=${gain.toFixed(2)}dB`,
  resample(RATE * 4),
  `alimiter=limit=${(10 ** (limit / 20)).toFixed(4)}:attack=5:release=50:level=false:latency=true`,
  resample(RATE),
].join(',')

// Integrated loudness, loudness range and true peak, read with ebur128 after an optional filter.
async function loudness(file, filter) {
  const chain = [filter, 'ebur128=peak=true:metadata=1', 'ametadata=mode=print'].filter(Boolean).join(',')
  const { stderr } = await run('ffmpeg', [...input(file), '-af', chain, '-f', 'null', '-'])
  const last = (key) => {
    const at = stderr.lastIndexOf(`lavfi.r128.${key}=`)
    return at < 0 ? Number.NaN : Number.parseFloat(stderr.slice(at + key.length + 12))
  }
  return { I: last('I'), LRA: last('LRA'), TP: 20 * Math.log10(last('true_peak')) }
}

// Limiting lowers the loudness a little, so the static gain is corrected until the limited
// signal measures -14 LUFS before encoding, the level loudnorm aims at too.
async function limiterAim(file, gain, limit) {
  for (let round = 1; round <= 3; round++) {
    const { I } = await loudness(file, limiterChain({ gain, limit }))
    if (Math.abs(I - TARGET.I) <= 0.05) break
    gain += TARGET.I - I
  }
  return { gain, limit }
}

const signed = (value, digits = 2) => {
  const rounded = Number(value.toFixed(digits))
  return `${rounded >= 0 ? '+' : ''}${rounded.toFixed(digits)}`
}

// One encode of a record into `part`: loudnorm pass 2 aimed at aim.I / aim.TP, or with --limiter
// aim.gain into a ceiling of aim.limit dBFS.
async function render(track, source, part, pass1, aim) {
  const kbps = track.kbps ?? KBPS
  if (limited.has(track.id)) {
    await run('ffmpeg', [...input(source), '-af', limiterChain(aim), ...encodeTo(part, kbps)])
    return { mode: 'limiter', gain: aim.gain }
  }
  const { stderr } = await run('ffmpeg', [...input(source), '-af', `${loudnormPass2(pass1, aim)},${resample(RATE)}`, ...encodeTo(part, kbps)])
  const pass2 = loudnormStats(stderr)
  const linear = pass2.normalization_type === 'linear'
  return { mode: pass2.normalization_type, gain: linear ? Number(aim.I.toFixed(2)) - Number(pass1.input_i) : null, pass2 }
}

async function encode(track) {
  const source = join(inDir, track.source)
  const dest = join(outDir, track.out)
  const part = `${dest}.part`
  const result = { id: track.id }
  try {
    if (!existsSync(source)) throw new Error(`source missing: ${source}`)
    const pass1 = await loudnormPass1(source)
    const gain = TARGET.I - Number(pass1.input_i)
    console.log(`${track.id}: measured ${pass1.input_i} LUFS, ${signed(Number(pass1.input_tp))} dBTP, LRA ${pass1.input_lra};` +
      ` one gain of ${signed(gain)} dB would peak at ${signed(Number(pass1.input_tp) + gain)} dBTP`)
    let aim = limited.has(track.id) ? await limiterAim(source, gain, LIMIT) : { I: TARGET.I, TP: TARGET.TP }
    for (let round = 1; ; round++) {
      Object.assign(result, await render(track, source, part, pass1, aim), { pass1, aim, renders: round })
      const encoded = await loudness(part)
      console.log(`${track.id}: render ${round}: ${result.mode}, encoded at ${encoded.I.toFixed(2)} LUFS, ${signed(encoded.TP)} dBTP`)
      if (encoded.TP <= VERIFY.TP || round === RENDERS) break
      const lower = encoded.TP - VERIFY.TP + PEAK_STEP
      aim = limited.has(track.id)
        ? await limiterAim(source, aim.gain, aim.limit - lower)
        : { I: aim.I, TP: Math.round((aim.TP - lower) * 100) / 100 }
    }
    renameSync(part, dest)
    console.log(`${track.id}: wrote ${track.out}, normalization_type ${result.mode}` +
      (result.gain === null ? '' : `, gain ${signed(result.gain)} dB`))
  } catch (error) {
    rmSync(part, { force: true })
    result.error = error.message
    console.error(`${track.id}: ${error.message}`)
  }
  return result
}

async function probe(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', file])
  return JSON.parse(stdout)
}

// Decodes the whole file; anything ffmpeg prints at -v error counts as a decode error.
async function decode(file) {
  const { stdout, stderr } = await run('ffmpeg', ['-v', 'error', '-progress', 'pipe:1', '-i', file, '-f', 'null', '-'])
  const times = [...stdout.matchAll(/out_time_us=(\d+)/g)]
  return { errors: stderr.trim(), seconds: times.length ? Number(times.at(-1)[1]) / 1e6 : Number.NaN }
}

function readBytes(file, position, length) {
  const buffer = Buffer.alloc(length)
  const fd = openSync(file, 'r')
  try {
    readSync(fd, buffer, 0, length, position)
  } finally {
    closeSync(fd)
  }
  return buffer
}

async function verify(track, encoded) {
  const source = join(inDir, track.source)
  const dest = join(outDir, track.out)
  const kbps = track.kbps ?? KBPS
  const row = { id: track.id, out: track.out, source: track.source, kbps, mode: encoded?.mode ?? null, gain: encoded?.gain ?? null, problems: [], notes: [] }
  const problem = (text) => row.problems.push(text)
  try {
    if (encoded?.error) problem(`encode failed: ${encoded.error}`)
    if (!existsSync(dest)) {
      problem('output missing')
      return row
    }
    const info = await probe(dest)
    const decoded = await decode(dest)
    row.after = {
      ...(await loudness(dest)),
      seconds: Number(info.format.duration),
      decodedSeconds: decoded.seconds,
      bytes: statSync(dest).size,
    }

    const audio = info.streams.filter((s) => s.codec_type === 'audio')
    const stream = audio[0]
    if (info.streams.length !== 1 || audio.length !== 1) problem(`expected one audio stream, found ${info.streams.length} streams`)
    if (stream?.codec_name !== 'mp3') problem(`codec ${stream?.codec_name}`)
    if (Number(stream?.sample_rate) !== RATE) problem(`sample rate ${stream?.sample_rate}`)
    if (stream?.channels !== 2) problem(`${stream?.channels} channels`)
    if (Number(stream?.bit_rate) !== kbps * 1000) problem(`bitrate ${stream?.bit_rate}`)
    const head = readBytes(dest, 0, 512)
    if (head.subarray(0, 3).toString('latin1') === 'ID3') problem('has an ID3v2 tag')
    if (readBytes(dest, row.after.bytes - 128, 3).toString('latin1') === 'TAG') problem('has an ID3v1 tag')
    if (!head.includes('Info')) problem('no constant-bitrate Info header')
    const tags = [...Object.keys(info.format.tags ?? {}), ...Object.keys(stream?.tags ?? {}).filter((key) => key !== 'encoder')]
    if (tags.length) problem(`tags left: ${tags.join(', ')}`)
    if (decoded.errors) problem(`decode: ${decoded.errors.split('\n')[0]}`)

    const { I, TP } = row.after
    if (!(Math.abs(I - TARGET.I) <= VERIFY.I)) problem(`integrated ${I.toFixed(2)} LUFS`)
    if (!(TP <= VERIFY.TP)) problem(`true peak ${signed(TP)} dBTP`)

    if (existsSync(source)) {
      const sourceInfo = await probe(source)
      const sourceDecoded = await decode(source)
      row.before = { ...(await loudness(source)), seconds: Number(sourceInfo.format.duration), decodedSeconds: sourceDecoded.seconds }
      const drift = Math.max(Math.abs(row.after.seconds - row.before.seconds), Math.abs(row.after.decodedSeconds - row.before.decodedSeconds))
      if (!(drift <= VERIFY.seconds)) problem(`duration off by ${drift.toFixed(3)} s`)
    } else {
      row.notes.push('source not found, so the duration was not compared')
    }
  } catch (error) {
    problem(error.message)
  }
  return row
}

const clock = (seconds) => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, '0')}`
const levels = (m) => (m ? `${m.I.toFixed(2)} / ${signed(m.TP)} / ${m.LRA.toFixed(1)}` : '-')

mkdirSync(outDir, { recursive: true })
const encoded = verifyOnly ? [] : await pool(tracks, jobs, encode)
const rows = await pool(tracks.map((track, index) => ({ track, encoded: encoded[index] })), jobs, (item) => verify(item.track, item.encoded))

console.log('\nverify (LUFS / dBTP / LRA, measured with ebur128 peak=true):')
for (const row of rows) {
  console.log([
    row.out.padEnd(20),
    (row.mode ?? '-').padEnd(8),
    `${row.kbps}k`,
    `before ${levels(row.before)}`.padEnd(30),
    `after ${levels(row.after)}`.padEnd(29),
    row.after ? clock(row.after.seconds) : '-',
    row.after && row.before ? `(${signed(row.after.seconds - row.before.seconds, 3)} s)` : '',
    row.after ? `${(row.after.bytes / 1e6).toFixed(2)} MB` : '',
    row.problems.length ? `FAIL: ${row.problems.join('; ')}` : 'ok',
    row.notes.join('; '),
  ].join('  ').trimEnd())
}
if (jsonPath) writeFileSync(jsonPath, `${JSON.stringify(rows.map((row, index) => ({ ...row, encode: encoded[index] ?? null })), null, 2)}\n`)
const failed = rows.filter((row) => row.problems.length)
console.log(failed.length ? `\n${failed.length} of ${rows.length} failed` : `\nall ${rows.length} verified`)
process.exit(failed.length ? 1 : 0)
