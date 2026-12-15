// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-doomsday.js and .css) loads when the record is picked.
// Placeholder from the scaffold: the theme's builder replaces the values.
export default {
  id: 'doomsday',
  name: 'Doomsday',
  themeColor: '#F4F1EA',
  fonts: null,
  sleeve: { paper: '#F3E6D3', ink: '#2A0E14', accent: '#A3213F', label: '#F08AA0', labelInk: '#2A0E14' },
  levels: { variant: 'steps' },
}
