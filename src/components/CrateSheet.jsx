import { useRef } from 'react'
import Sheet from '../sheets/Sheet'
import { closeSheet } from '../sheets/sheetStore'
import { usePlayer } from '../player/PlayerContext'
import { useTheme } from '../theme/ThemeContext'
import { goTo } from '../navigation/goTo'

function CrateRecord({ record, isLoaded, onCue }) {
  return (
    <li>
      <button
        type="button"
        className="crate-sheet__record"
        aria-label={
          isLoaded
            ? `${record.title} by ${record.artist} is on the deck`
            : `Load ${record.title} by ${record.artist}`
        }
        aria-pressed={isLoaded}
        data-theme-prefetch={record.id}
        onClick={() => {
          if (!isLoaded) {
            onCue(record)
          }
        }}
      >
        <img src={record.cover} alt="" width="72" height="72" loading="lazy" decoding="async" />
        <span className="crate-sheet__text">
          <span className="display crate-sheet__title">{record.title}</span>
          <span className="crate-sheet__artist">{record.artist}</span>
        </span>
        {isLoaded ? <span className="pill mono pill--on">On deck</span> : null}
      </button>
    </li>
  )
}

/* The applied theme's name. Only the pill reads the theme, so a theme change,
   which commits inside the theme wave, does not re-render the whole sheet. */
function ThemePill() {
  const { theme } = useTheme()

  return <span className="pill mono">{`Theme / ${theme.name}`}</span>
}

/* Mounted the first time the sheet opens, so the player is read only then. */
function CrateBody() {
  const {
    records,
    nextRecord,
    loadedRecord,
    isPlaying,
    isLoading,
    playbackError,
    cueRecord,
    play,
    pause,
    next,
    eject,
  } = usePlayer()
  const playButtonRef = useRef(null)

  return (
    <>
      <div className="sheet__header">
        <button type="button" className="icon-button sheet__close" aria-label="Close" onClick={() => closeSheet('crate')}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
        <p id="crate-sheet-title" className="eyebrow mono">The crate</p>
        <span className="stack mono">Plays music</span>
      </div>

      <ul className="crate-sheet__records">
        {records.map((record) => (
          <CrateRecord
            key={record.id}
            record={record}
            isLoaded={loadedRecord?.id === record.id}
            onCue={cueRecord}
          />
        ))}
      </ul>

      {playbackError ? (
        <p className="console__error" role="alert">{playbackError}</p>
      ) : null}

      <div className="crate-sheet__transport">
        {/* aria-disabled, not disabled: a disabled button drops keyboard focus
            out of the sheet. play() itself does nothing while a record loads. */}
        <button
          ref={playButtonRef}
          type="button"
          className="btn btn--primary"
          aria-disabled={!isPlaying && isLoading}
          data-theme-prefetch={loadedRecord ? undefined : records[0].id}
          onClick={isPlaying ? pause : play}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="btn btn--outline"
          aria-label="Next record"
          data-theme-prefetch={nextRecord.id}
          onClick={next}
        >
          Next
        </button>
        {loadedRecord ? (
          <button
            type="button"
            className="crate-sheet__reset"
            onClick={() => {
              eject()
              // This button is about to go, and focus must stay in the sheet.
              playButtonRef.current.focus()
            }}
          >
            Back to the default theme
          </button>
        ) : null}
      </div>

      <div className="crate-sheet__foot">
        <ThemePill />
        <a
          href="#records"
          className="text-link"
          onClick={(event) => {
            event.preventDefault()
            // Closed at once and not through the store: while the dialog is
            // modal, nothing on the page behind it can take focus.
            event.currentTarget.closest('dialog').close()
            goTo('records')
          }}
        >
          Side B
        </a>
      </div>
    </>
  )
}

/**
 * The crate as a sheet, so a record can be picked from anywhere on the page:
 * a bottom sheet on phones, a drawer under the header from 960px. It reads
 * and drives the same player as the turntable in "Side B".
 */
export default function CrateSheet() {
  return (
    <Sheet name="crate" className="sheet--crate" labelledBy="crate-sheet-title">
      <CrateBody />
    </Sheet>
  )
}
