// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-di-sunog.js and .css) loads when the record is picked.
// Placeholder from the scaffold: the theme's builder replaces the values.
export default {
  id: 'di-sunog',
  name: 'Di Sunog',
  themeColor: '#F4F1EA',
  fonts: null,
  sleeve: { paper: '#F2E8D5', ink: '#15100C', accent: '#A63F0C', label: '#EBC15A', labelInk: '#15100C' },
  levels: { variant: 'area' },
}
