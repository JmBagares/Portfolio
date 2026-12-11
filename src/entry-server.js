import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import Root from './Root.jsx'

/**
 * Build-time only. scripts/prerender.mjs calls this to get the homepage as
 * an HTML string, which it writes into dist/index.html.
 */
export function render() {
  return renderToString(createElement(Root))
}
