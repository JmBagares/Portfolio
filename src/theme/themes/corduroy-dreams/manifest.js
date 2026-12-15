// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-corduroy-dreams.js and .css) loads when the record is picked.
// Placeholder from the scaffold: the theme's builder replaces the values.
export default {
  id: 'corduroy-dreams',
  name: 'Corduroy Dreams',
  themeColor: '#F4F1EA',
  fonts: null,
  sleeve: { paper: '#DDE1C5', ink: '#3A2418', accent: '#8F3D1C', label: '#E3A535', labelInk: '#3A2418' },
  levels: { variant: 'line' },
}
