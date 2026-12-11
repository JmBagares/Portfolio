import Sheet from '../sheets/Sheet'
import { closeSheet } from '../sheets/sheetStore'
import { FEATURED_WORK, MORE_WORK } from '../data/work'
import { FEATURED_OPERATIONS, MORE_OPERATIONS } from '../data/operations'
import { trackNumber } from '../data/trackNumber'
import { RESUME_FILENAME, RESUME_URL } from '../data/links'
import { goTo } from '../navigation/goTo'
import { trackEvent } from '../utils/analytics'

// The tracks that follow the featured ones share one row: "05–09".
function trackRange(featured, more) {
  return `${trackNumber(featured.length + 1)}–${trackNumber(featured.length + more.length)}`
}

/**
 * The page in running order. Every label is one the page already prints: a
 * section's eyebrow with its heading or nav word, and each track's title.
 * `id` is the element a row jumps to.
 */
const RUNNING_ORDER = [
  {
    id: 'work',
    eyebrow: 'Side A',
    title: 'Selected work',
    tracks: [
      ...FEATURED_WORK.map((project, index) => ({
        id: `track-${project.id}`,
        number: trackNumber(index + 1),
        title: project.title,
      })),
      { id: 'work-more', number: trackRange(FEATURED_WORK, MORE_WORK), title: 'Also on the record' },
    ],
  },
  {
    id: 'operations',
    eyebrow: 'Session work',
    title: 'Operations and automation',
    tracks: [
      ...FEATURED_OPERATIONS.map((project) => ({
        id: `track-${project.id}`,
        number: project.number,
        title: project.title,
      })),
      { id: 'operations-more', number: trackRange(FEATURED_OPERATIONS, MORE_OPERATIONS), title: 'Also in the session' },
    ],
  },
  { id: 'experience', eyebrow: 'Credits', title: 'Experience' },
  { id: 'about', eyebrow: 'Liner notes', title: 'About' },
  { id: 'records', eyebrow: 'Side B', title: 'Records' },
  { id: 'contact', eyebrow: 'Get in touch', title: 'Contact' },
]

// A dialog gives its first focus to the element that has the autofocus
// attribute. Without one it would go to the panel, which scrolls and so can
// take focus, and a keyboard user would see no focus ring at all. React
// does not write this attribute for an element it creates in the browser.
function takeFirstFocus(node) {
  node?.setAttribute('autofocus', '')
}

/* Mounted the first time the sheet opens, so no title is printed twice in
   the pre-rendered page. */
function TracklistBody({ activeId }) {
  const handleJump = (event) => {
    event.preventDefault()
    // Closed at once and not through the store: while the dialog is modal,
    // nothing on the page behind it can take focus.
    event.currentTarget.closest('dialog').close()
    goTo(event.currentTarget.getAttribute('href').slice(1))
  }

  return (
    <>
      <div className="sheet__header">
        <button ref={takeFirstFocus} type="button" className="icon-button sheet__close" aria-label="Close" onClick={() => closeSheet('tracklist')}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        <p className="eyebrow mono">Tracklist</p>
      </div>

      <nav aria-label="Tracklist">
        <ol className="running-order">
          {RUNNING_ORDER.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="running-order__section"
                aria-current={section.id === activeId ? 'location' : undefined}
                onClick={handleJump}
              >
                <span className="eyebrow mono">{section.eyebrow}</span>
                <span className="running-order__title display">{section.title}</span>
              </a>
              {section.tracks ? (
                <ol className="running-order__tracks">
                  {section.tracks.map((track) => (
                    <li key={track.id}>
                      <a href={`#${track.id}`} className="running-order__track" onClick={handleJump}>
                        <span className="running-order__number mono">{track.number}</span>
                        <span className="running-order__title display">{track.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              ) : null}
            </li>
          ))}
        </ol>
      </nav>

      <div className="running-order__foot">
        <a
          href={RESUME_URL}
          download={RESUME_FILENAME}
          className="btn btn--primary"
          onClick={() => {
            trackEvent('cv_download', { location: 'mobile-menu' })
            closeSheet('tracklist')
          }}
        >
          Download resume
        </a>
      </div>
    </>
  )
}

/**
 * The menu under 960px: the page's running order as a bottom sheet, opened
 * by the menu button in the header. Any section or featured track is one tap
 * from here.
 */
export default function TracklistSheet({ activeId }) {
  return (
    <Sheet name="tracklist" className="sheet--tracklist" label="Tracklist">
      <TracklistBody activeId={activeId} />
    </Sheet>
  )
}
