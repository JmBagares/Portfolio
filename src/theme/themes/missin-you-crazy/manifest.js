// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-missin-you-crazy.js and .css) loads when the record is picked.
export default {
  id: 'missin-you-crazy',
  name: "Missin' you crazy",
  themeColor: '#1A1A2E',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&display=swap',
    faces: ["700 1em 'Playfair Display'", "800 1em 'Playfair Display'"],
  },
  sleeve: { paper: '#1A1A2E', ink: '#F3EDF9', accent: '#F06292', label: '#7A6EE6', labelInk: '#0D0B1E' },
  levels: { variant: 'area' },
}
