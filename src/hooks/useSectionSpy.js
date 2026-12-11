import { useEffect, useState } from 'react'

// Sections in page order, marked in the page with data-spy. "records" has no
// link in the header nav, so no link is marked while the turntable is being
// read.
export const SPY_IDS = ['work', 'operations', 'experience', 'about', 'records', 'contact']

/**
 * The section being read: the last one whose top edge has passed a line 35%
 * of the way down the window. Returns '' above the first section, and on the
 * server and the first render in the browser.
 *
 * Two IntersectionObservers and no scroll listener.
 */
export default function useSectionSpy() {
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      return undefined
    }

    const passed = new Set()
    let isAtPageEnd = false

    const publish = () => {
      let current = ''

      for (const id of SPY_IDS) {
        if (passed.has(id)) {
          current = id
        }
      }

      // The last section can be too short for its top to reach the line.
      setActiveId(current && isAtPageEnd ? 'contact' : current)
    }

    // The root reaches far above the window and stops 35% of the way down,
    // so a section is "intersecting" from the moment its top edge passes the
    // line, however far the page has gone on since.
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            passed.add(entry.target.dataset.spy)
          } else {
            passed.delete(entry.target.dataset.spy)
          }
        }

        publish()
      },
      { rootMargin: '100000px 0px -65% 0px' },
    )

    // The footer nearly all on screen means the page can go no further.
    const footerObserver = new IntersectionObserver(
      (entries) => {
        isAtPageEnd = entries[entries.length - 1].intersectionRatio >= 0.9
        publish()
      },
      { threshold: 0.9 },
    )

    for (const section of document.querySelectorAll('[data-spy]')) {
      sectionObserver.observe(section)
    }

    const footer = document.querySelector('.site-footer')

    if (footer) {
      footerObserver.observe(footer)
    }

    return () => {
      sectionObserver.disconnect()
      footerObserver.disconnect()
    }
  }, [])

  return activeId
}
