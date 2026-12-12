import { FEATURED_WORK } from '../data/work'
import { FEATURED_OPERATIONS } from '../data/operations'
import { trackNumber } from '../data/trackNumber'
import { openSheet } from '../sheets/sheetStore'

const SIDES = [
  {
    eyebrow: 'Side A',
    href: '#work',
    tracks: FEATURED_WORK.map((project, index) => ({ id: project.id, number: trackNumber(index + 1), title: project.title })),
  },
  {
    eyebrow: 'Session work',
    href: '#operations',
    tracks: FEATURED_OPERATIONS.map((project) => ({ id: project.id, number: project.number, title: project.title })),
  },
]

// Like the record chip in the header: a link to Side B until the page is
// hydrated, and in a browser without <dialog>; otherwise it opens the crate.
function handlePickClick(event) {
  const isPlainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

  if (!isPlainClick || !window.HTMLDialogElement?.prototype.showModal) {
    return
  }

  event.preventDefault()
  openSheet('crate')
}

function TrackLine({ number, title }) {
  return (
    <>
      <span className="sleeve-art__number mono">{number}</span>
      <span className="sleeve-art__title display">{title}</span>
    </>
  )
}

function PickARecord() {
  return (
    <>
      <span className="sleeve-art__number mono" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
          <circle cx="5" cy="5" r="5" />
          <circle cx="5" cy="5" r="1.4" fill="var(--surface)" />
        </svg>
      </span>
      <span className="sleeve-art__title display">Pick a record</span>
    </>
  )
}

/**
 * The back of the hero sleeve: the featured tracks, printed. Every word is
 * one the page already uses.
 *
 * It is printed two ways and the stylesheet shows one. With a mouse, on a
 * card with room for a row per title, each title jumps to its track the way
 * the tracklist sheet does (src/navigation/goTo.js opens the track and lands
 * on it). On a touch screen, and on a smaller card, each side is one link at
 * least 44px tall, to its section or the crate, and the titles in it are
 * printed text.
 */
export default function SleeveBack() {
  return (
    <div className="sleeve-art__back">
      <div className="sleeve-art__sides sleeve-art__sides--tracks">
        {SIDES.map((side) => (
          <div key={side.eyebrow} className="sleeve-art__side">
            <p className="sleeve-art__eyebrow mono">{side.eyebrow}</p>
            <ol className="sleeve-art__tracks">
              {side.tracks.map((track) => (
                <li key={track.id}>
                  <a href={`#track-${track.id}`} className="sleeve-art__track">
                    <TrackLine number={track.number} title={track.title} />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}
        <div className="sleeve-art__side">
          <p className="sleeve-art__eyebrow mono">Side B</p>
          <a href="#records" className="sleeve-art__track" onClick={handlePickClick}>
            <PickARecord />
          </a>
        </div>
      </div>
      <div className="sleeve-art__sides sleeve-art__sides--blocks">
        {SIDES.map((side) => (
          <a key={side.eyebrow} href={side.href} className="sleeve-art__side">
            <span className="sleeve-art__eyebrow mono">{side.eyebrow}</span>
            {side.tracks.map((track) => (
              <span key={track.id} className="sleeve-art__track">
                <TrackLine number={track.number} title={track.title} />
              </span>
            ))}
          </a>
        ))}
        <a href="#records" className="sleeve-art__side" onClick={handlePickClick}>
          <span className="sleeve-art__eyebrow mono">Side B</span>
          <span className="sleeve-art__track">
            <PickARecord />
          </span>
        </a>
      </div>
      <p className="sleeve-art__caption mono">
        <span>Tracklist</span>
        <span>Side A</span>
      </p>
    </div>
  )
}
