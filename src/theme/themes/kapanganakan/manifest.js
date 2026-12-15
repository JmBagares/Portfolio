// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-kapanganakan.js and .css) loads when the record is picked.
// Colours from the owner's cover (src/assets/BG/kapanganakan.webp): the night at its top, the sulphur ink round
// every wall.
export default {
  id: 'kapanganakan',
  name: 'Kapanganakan',
  themeColor: '#120F0B',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@600;800&display=swap',
    faces: ["800 1em 'Grenze Gotisch'", "600 1em 'Grenze Gotisch'"],
  },
  sleeve: { paper: '#120F0B', ink: '#E8C82A', accent: '#E8C82A', label: '#E8C82A', labelInk: '#120F0B' },
  levels: { variant: 'steps' },
}
