// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-di-sunog.js and .css) loads when the record is picked.
// Di Sunog, "Dry Brush": the cover's black ink on white paper, and nothing else.
export default {
  id: 'di-sunog',
  name: 'Di Sunog',
  themeColor: '#FFF',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap',
    faces: ["400 1em 'Archivo Black'"],
  },
  sleeve: { paper: '#FFFFFF', ink: '#000000', accent: '#000000', label: '#FFFFFF', labelInk: '#000000' },
  levels: { variant: 'area' },
}
