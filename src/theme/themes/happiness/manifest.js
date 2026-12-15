// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-happiness.js and .css) loads when the record is picked.
// Every colour below is sampled from the record's cover (src/assets/BG/SeeYouAgain.webp): the sky's gold and
// orange, a sunflower's petals and seed head, the olive of the hills.
export default {
  id: 'happiness',
  name: 'Happiness',
  themeColor: '#FDB52C',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&display=swap',
    faces: ["700 1em 'Fraunces'", "600 1em 'Fraunces'"],
  },
  sleeve: { paper: '#FE971A', ink: '#1A0D07', accent: '#434222', label: '#F2BC35', labelInk: '#1A0D07' },
  levels: { variant: 'area' },
}
