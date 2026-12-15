// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-happiness.js and .css) loads when the record is picked.
export default {
  id: 'happiness',
  name: 'Happiness',
  themeColor: '#FFF8E7',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&display=swap',
    faces: ["600 1em 'Quicksand'", "700 1em 'Quicksand'"],
  },
  sleeve: { paper: '#FFF8E7', ink: '#5F4432', accent: '#8A4A12', label: '#F09A54', labelInk: '#2A1608' },
  levels: { variant: 'area' },
}
