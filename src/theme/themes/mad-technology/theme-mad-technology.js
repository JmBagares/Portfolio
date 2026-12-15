// The theme's lazy entry: src/theme/registry.js imports it when the record is picked (or prefetched), so this
// file, its CSS and everything it imports load only then. No top-level side effects.
import './theme-mad-technology.css'
import DeckRing from './DeckRing.jsx'

export { default as Backdrop } from './Backdrop.jsx'
export { default as BandLayer } from './BandLayer.jsx'
export const slots = { deck: DeckRing }
