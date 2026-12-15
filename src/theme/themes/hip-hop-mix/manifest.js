// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-hip-hop-mix.js and .css) loads when the record is picked.
// The sleeve colours are the cover's own: its white ground, its black brush lettering and its red one.
export default {
  id: 'hip-hop-mix',
  name: 'Hip-hop mix',
  themeColor: '#FBF0AE',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Permanent+Marker&display=swap',
    faces: ["400 1em 'Permanent Marker'"],
  },
  sleeve: { paper: '#F6F5F1', ink: '#111111', accent: '#B3141F', label: '#B3141F', labelInk: '#FFFFFF' },
  levels: { variant: 'bars' },
}
