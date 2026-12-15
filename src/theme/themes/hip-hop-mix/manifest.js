// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-hip-hop-mix.js and .css) loads when the record is picked.
export default {
  id: 'hip-hop-mix',
  name: 'Hip-hop mix',
  themeColor: '#0A0A0A',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap',
    faces: ["400 1em 'Archivo Black'"],
  },
  sleeve: { paper: '#0A0A0A', ink: '#F6F1E7', accent: '#D4AF37', label: '#8C8C8C', labelInk: '#0A0A0A' },
  levels: { variant: 'area' },
}
