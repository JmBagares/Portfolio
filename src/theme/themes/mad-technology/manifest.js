// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-mad-technology.js and .css) loads when the record is picked.
// "Chrome & Flame": the 1970s comic page of the record's cover. The sleeve is the cover in a brush-ink sleeve
// with a flame keyline and chrome lettering; the disc label is the cover's caption-box yellow.
export default {
  id: 'mad-technology',
  name: 'Mad Technology',
  themeColor: '#D6A3B9',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Kanit:ital,wght@1,800;1,900&display=swap',
    faces: ["italic 900 1em 'Kanit'", "italic 800 1em 'Kanit'"],
  },
  sleeve: { paper: '#0E090C', ink: '#F3F8F9', accent: '#FC2F02', label: '#FADE1D', labelInk: '#0E090C' },
  levels: { variant: 'bars' },
}
