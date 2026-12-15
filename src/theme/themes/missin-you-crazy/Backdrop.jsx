/**
 * The page background, mounted in the fixed .theme-backdrop host (src/theme/ThemeBackdrop.jsx) inside the theme
 * wave. Decorative: the host is aria-hidden and takes no pointer events. Until this theme is redesigned it paints
 * the theme's own --bg, which is how the page looked before the theme folders.
 */
export default function Backdrop() {
  return <div className="missin-you-crazy-backdrop" />
}
