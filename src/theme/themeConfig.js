/**
 * Theme engine configuration.
 *
 * Each theme defines:
 *   name       – label shown on the turntable
 *   themeColor – browser chrome colour (meta theme-color)
 *   bodyClass  – class added to <body> for per-theme selectors
 *   css        – CSS custom properties applied to :root
 *
 * The default theme is the "liner notes" look: paper, indigo ink, vermilion.
 * Its values are the :root defaults in src/index.css. The other three switch
 * on when their record is on the turntable and override those defaults; their
 * keys match the record ids in src/data/records.js.
 */

export const THEME_DEFAULT = 'default'

const themes = {
  /* ── Default: paper and indigo ───────────────────────────────── */
  // The default values live in src/index.css (:root), so the first paint is
  // already themed. Returning to this theme simply removes the overrides.
  [THEME_DEFAULT]: {
    name: 'Default',
    themeColor: '#F4F1EA',
    bodyClass: '',
    css: {},
  },

  /* ── See You Again: warm cream and tangerine ─────────────────── */
  happiness: {
    name: 'Happiness',
    themeColor: '#FFF8E7',
    bodyClass: 'theme-happiness',
    css: {
      '--bg': '#FFF8E7',
      '--surface': '#FFFDF5',
      '--field': '#FFFFFF',
      '--ink': '#5F4432',
      '--text': '#5F4432',
      '--muted': '#7B563A',
      '--line': 'rgba(95, 68, 50, 0.2)',
      '--line-strong': 'rgba(95, 68, 50, 0.4)',
      '--accent': '#8A4A12',
      '--accent-fill': '#F4A261',
      '--on-accent': '#3B2414',
      '--btn-bg': '#F4A261',
      '--btn-text': '#3B2414',
      '--focus': '#8A4A12',
      '--shadow': 'rgba(95, 68, 50, 0.18)',

      '--head-font': "'Quicksand', 'Trebuchet MS', sans-serif",
      '--head-weight': '700',
      '--head-weight-sub': '700',
      '--head-tracking': '-0.02em',
      '--head-leading': '1.02',

      '--panel-a': '#FBE6C6',
      '--panel-b': '#3B2A1E',
      '--panel-c': '#F3E3C3',
      '--thumb-bg': '#F3E3C3',
      '--device': '#3B2A1E',
      '--img-filter': 'none',

      '--vinyl-a': '#2A1D14',
      '--vinyl-b': '#4A3526',
      '--label': '#F09A54',
      '--label-ink': '#2A1608',

      '--band-bg': '#FBE6C6',
      '--band-ink': '#5F4432',
      '--band-muted': '#7B563A',
      '--band-accent': '#8A4A12',
      '--band-line': 'rgba(95, 68, 50, 0.32)',

      '--plinth': '#FFF8E7',
      '--plinth-edge': 'rgba(95, 68, 50, 0.2)',
      '--plinth-ink': '#5F4432',
      '--plinth-muted': '#7B563A',
      '--plinth-accent': '#8A4A12',
      '--plinth-line': 'rgba(95, 68, 50, 0.32)',
      '--deck-accent': '#F4A261',
      '--deck-on-accent': '#3B2414',

      '--screen-bg': '#3B2A1E',
      '--screen-ink': '#FFF8E7',
      '--screen-muted': '#E8CFAE',
      '--screen-accent': '#F4A261',

      '--spin': '2.2s',
      '--ease': 'cubic-bezier(0.34, 1.4, 0.5, 1)',
      '--reveal-shift': '26px',
      '--reveal-time': '0.7s',
    },
  },

  /* ── Nobody Knows: midnight navy and rose ────────────────────── */
  'missin-you-crazy': {
    name: "Missin' you crazy",
    themeColor: '#1A1A2E',
    bodyClass: 'theme-missin',
    css: {
      '--bg': '#1A1A2E',
      '--surface': '#16213E',
      '--field': '#0F1730',
      '--ink': '#F3EDF9',
      '--text': '#E4DEF2',
      '--muted': '#B9B3D6',
      '--line': 'rgba(243, 237, 249, 0.16)',
      '--line-strong': 'rgba(243, 237, 249, 0.36)',
      '--accent': '#F06292',
      '--accent-fill': '#F06292',
      '--on-accent': '#1A1A2E',
      '--btn-bg': '#F06292',
      '--btn-text': '#1A1A2E',
      '--focus': '#F06292',
      '--shadow': 'rgba(0, 0, 0, 0.4)',

      '--head-font': "'Playfair Display', Georgia, serif",
      '--head-weight': '800',
      '--head-weight-sub': '700',
      '--head-tracking': '-0.02em',
      '--head-leading': '1.04',

      '--panel-a': '#23294F',
      '--panel-b': '#0D0D1A',
      '--panel-c': '#2A2444',
      '--thumb-bg': '#23294F',
      '--device': '#050510',
      '--img-filter': 'none',

      '--vinyl-a': '#050510',
      '--vinyl-b': '#2B2B4A',
      '--label': '#7A6EE6',
      '--label-ink': '#0D0B1E',

      '--band-bg': '#12122A',
      '--band-ink': '#F3EDF9',
      '--band-muted': '#B9B3D6',
      '--band-accent': '#F06292',
      '--band-line': 'rgba(243, 237, 249, 0.28)',

      '--plinth': '#16213E',
      '--plinth-edge': 'rgba(243, 237, 249, 0.16)',
      '--plinth-ink': '#F3EDF9',
      '--plinth-muted': '#B9B3D6',
      '--plinth-accent': '#F06292',
      '--plinth-line': 'rgba(243, 237, 249, 0.28)',
      '--deck-accent': '#F06292',
      '--deck-on-accent': '#1A1A2E',

      '--screen-bg': '#0D0D1A',
      '--screen-ink': '#F3EDF9',
      '--screen-muted': '#B9B3D6',
      '--screen-accent': '#F06292',

      '--spin': '3.2s',
      '--ease': 'cubic-bezier(0.22, 1, 0.36, 1)',
      '--reveal-shift': '12px',
      '--reveal-time': '1s',
    },
  },

  /* ── Write This Down: black and gold ─────────────────────────── */
  'hip-hop-mix': {
    name: 'Hip-hop mix',
    themeColor: '#0A0A0A',
    bodyClass: 'theme-hiphop',
    css: {
      '--bg': '#0A0A0A',
      '--surface': '#161616',
      '--field': '#0F0F0F',
      '--ink': '#F6F1E7',
      '--text': '#E2DDD2',
      '--muted': '#BDB8AE',
      '--line': 'rgba(246, 241, 231, 0.16)',
      '--line-strong': 'rgba(246, 241, 231, 0.36)',
      '--accent': '#D4AF37',
      '--accent-fill': '#D4AF37',
      '--on-accent': '#0A0A0A',
      '--btn-bg': '#D4AF37',
      '--btn-text': '#0A0A0A',
      '--focus': '#D4AF37',
      '--shadow': 'rgba(0, 0, 0, 0.5)',

      '--head-font': "'Archivo Black', Impact, 'Arial Black', sans-serif",
      '--head-weight': '400',
      '--head-weight-sub': '400',
      '--head-tracking': '-0.02em',
      '--head-leading': '1.02',

      '--panel-a': '#1C1C1C',
      '--panel-b': '#000000',
      '--panel-c': '#1C1C1C',
      '--thumb-bg': '#1C1C1C',
      '--device': '#000000',
      '--img-filter': 'grayscale(1) contrast(1.06)',

      '--vinyl-a': '#050505',
      '--vinyl-b': '#303030',
      '--label': '#D4AF37',
      '--label-ink': '#0A0A0A',

      '--band-bg': '#050505',
      '--band-ink': '#F6F1E7',
      '--band-muted': '#BDB8AE',
      '--band-accent': '#D4AF37',
      '--band-line': 'rgba(246, 241, 231, 0.28)',

      '--plinth': '#1A1A1A',
      '--plinth-edge': 'rgba(246, 241, 231, 0.16)',
      '--plinth-ink': '#F6F1E7',
      '--plinth-muted': '#BDB8AE',
      '--plinth-accent': '#D4AF37',
      '--plinth-line': 'rgba(246, 241, 231, 0.28)',
      '--deck-accent': '#D4AF37',
      '--deck-on-accent': '#0A0A0A',

      '--screen-bg': '#000000',
      '--screen-ink': '#F6F1E7',
      '--screen-muted': '#BDB8AE',
      '--screen-accent': '#D4AF37',

      '--spin': '1.5s',
      '--ease': 'cubic-bezier(0.7, 0, 0.2, 1)',
      '--reveal-shift': '10px',
      '--reveal-time': '0.35s',
    },
  },
}

export default themes
