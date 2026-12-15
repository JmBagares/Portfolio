// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-missin-you-crazy.js and .css) loads when the record is picked.
// "Three A.M. Window": the page is a dark window at night in the rain. The sleeve takes the cover's own colours
// (its slate field and white roundel); the amber keyline is the one light still on.
export default {
  id: 'missin-you-crazy',
  name: "Missin' you crazy",
  themeColor: '#0D1326',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap',
    faces: ["400 1em 'Instrument Serif'", "italic 400 1em 'Instrument Serif'"],
  },
  sleeve: { paper: '#375466', ink: '#F8FCFC', accent: '#FFC98B', label: '#F8FCFC', labelInk: '#375466' },
  levels: { variant: 'line' },
}
