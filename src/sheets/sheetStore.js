/**
 * Which sheet is open: the crate or the tracklist, and later the lightbox.
 *
 * There is one slot, so two sheets can never be open together. `seen` records
 * the sheets that have been opened at least once: a sheet's content is not
 * rendered until then, which keeps it out of the pre-rendered page.
 *
 * Plain module state, read by Sheet.jsx through useSyncExternalStore. Call
 * openSheet and closeSheet only from event handlers and effects.
 */

const CLOSED = { open: null, payload: null, seen: {} }

let state = CLOSED
const listeners = new Set()

function setState(next) {
  state = next

  for (const listener of listeners) {
    listener()
  }
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getSnapshot() {
  return state
}

// The pre-rendered page and the first render in the browser: every sheet
// closed and none seen.
export function getServerSnapshot() {
  return CLOSED
}

/** Opens one sheet, closing any other. `payload` is handed to its content. */
export function openSheet(name, payload = null) {
  if (state.open === name && state.payload === payload) {
    return
  }

  setState({
    open: name,
    payload,
    seen: state.seen[name] ? state.seen : { ...state.seen, [name]: true },
  })
}

/**
 * Closes the sheet if it is the open one. The payload stays until the next
 * openSheet, so a sheet still shows its content while it slides away.
 */
export function closeSheet(name) {
  if (state.open !== name) {
    return
  }

  setState({ ...state, open: null })
}
