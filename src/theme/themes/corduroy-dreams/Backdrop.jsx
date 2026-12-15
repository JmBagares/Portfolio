/**
 * The page background, mounted in the fixed .theme-backdrop host (src/theme/ThemeBackdrop.jsx) inside the theme
 * wave. Decorative: the host is aria-hidden and takes no pointer events. Placeholder from the scaffold: one static
 * gradient, drawn by theme-corduroy-dreams.css.
 */
export default function Backdrop() {
  return <div className="corduroy-dreams-backdrop" />
}
