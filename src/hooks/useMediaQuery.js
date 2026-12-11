import { useCallback, useSyncExternalStore } from 'react'

const getServerSnapshot = () => false

/**
 * Whether a CSS media query matches, kept up to date as the window changes.
 *
 * The pre-rendered page and the first render in the browser both get `false`,
 * so the two agree. A browser where the query matches renders once more
 * straight after. Build the `false` case as the page that ships, and treat
 * `true` as the upgrade.
 */
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, getServerSnapshot)
}
