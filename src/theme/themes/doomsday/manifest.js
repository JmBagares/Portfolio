// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-doomsday.js and .css) loads when the record is picked.
// Colours from the owner's cover (src/assets/BG/doomsday.webp): the sleeve is the cover's own lavender sky with
// its comic ink, and the disc label is the gold of its title banner, inked black.
export default {
  id: 'doomsday',
  name: 'Doomsday',
  themeColor: '#AAA6C4',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Bangers&display=swap',
    faces: ["400 1em 'Bangers'"],
  },
  sleeve: { paper: '#8482A0', ink: '#0B0A10', accent: '#0B0A10', label: '#F2B947', labelInk: '#0B0A10' },
  levels: { variant: 'steps' },
}
