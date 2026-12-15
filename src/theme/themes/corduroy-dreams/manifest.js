// Loaded up front for every visitor: plain data only, no imports, no browser globals.
// The rest of the theme (theme-corduroy-dreams.js and .css) loads when the record is picked.
// Corduroy Dreams, "Echo Room": the cover's mint room. The sleeve colours come from the cover: the upper wall
// (paper), the shirt and cat (ink), the pillow stripe (accent) and the cover's middle green (the disc label).
export default {
  id: 'corduroy-dreams',
  name: 'Corduroy Dreams',
  themeColor: '#C4EDBC',
  fonts: {
    href: 'https://fonts.googleapis.com/css2?family=Young+Serif&display=swap',
    faces: ["400 1em 'Young Serif'"],
  },
  sleeve: { paper: '#A4E5A8', ink: '#0B2713', accent: '#A75508', label: '#8DD593', labelInk: '#0B2713' },
  levels: { variant: 'line' },
}
