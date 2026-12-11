/* global __BUILD_YEAR__ */
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const getCurrentYear = () => new Date().getFullYear()
const getBuildYear = () => __BUILD_YEAR__

export default function SiteFooter() {
  // The pre-rendered page carries the year the site was built. The browser
  // starts from that same year, then shows the visitor's current year.
  const year = useSyncExternalStore(subscribe, getCurrentYear, getBuildYear)

  return (
    <footer className="site-footer">
      <div className="site-footer__inner shell">
        <span>{`© ${year} Jan Manuel Bagares`}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  )
}
