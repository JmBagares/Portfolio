import { useEffect, useRef, useSyncExternalStore } from 'react'
import { closeSheet, getServerSnapshot, getSnapshot, subscribe } from './sheetStore'

/**
 * The shell every sheet shares: a native modal <dialog>, so the focus trap,
 * Esc, the Android back gesture and the return of focus to the opener come
 * from the browser. Open it with openSheet(name) from sheetStore.
 *
 * The content is rendered the first time the sheet opens and not before, so
 * the pre-rendered page holds an empty, closed dialog. `children` may be a
 * function of the payload given to openSheet.
 *
 * Name the dialog with `labelledBy` (the id of a title inside it) or `label`.
 */
export default function Sheet({ name, className = '', labelledBy, label, children }) {
  const dialogRef = useRef(null)
  const { open, payload, seen } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const isOpen = open === name

  useEffect(() => {
    const dialog = dialogRef.current

    // A browser too old for modal dialogs: leave the sheet closed instead of
    // throwing, which would blank the page.
    if (typeof dialog.showModal !== 'function') {
      if (isOpen) {
        closeSheet(name)
      }

      return
    }

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen, name])

  return (
    <dialog
      ref={dialogRef}
      id={`sheet-${name}`}
      className={`sheet ${className}`}
      aria-labelledby={labelledBy}
      aria-label={label}
      onClose={() => closeSheet(name)}
      onClick={(event) => {
        // The panel covers the whole dialog, so a click that lands on the
        // dialog itself is a click on the backdrop.
        if (event.target === event.currentTarget) {
          closeSheet(name)
        }
      }}
    >
      {seen[name] ? (
        <div className="sheet__panel">
          {typeof children === 'function' ? children(payload) : children}
        </div>
      ) : null}
    </dialog>
  )
}
