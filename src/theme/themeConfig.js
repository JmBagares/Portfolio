/**
 * The themes the site knows, as small manifests. This file is in the first
 * download and Node can import it (the build checks do), so it holds only
 * plain data.
 *
 * The default theme is the "liner notes" look: paper, indigo ink, vermilion.
 * Its tokens are the :root block in src/index.css, so the first paint is
 * already themed, and it has no folder and no code of its own.
 *
 * Each record has a theme with the same id (src/data/records.js), in its own
 * folder: src/theme/themes/<id>/. Its manifest.js is imported here; its
 * tokens, rules, background, font and code load only when the record is
 * picked (src/theme/registry.js, src/theme/loadTheme.js). See
 * src/theme/themes/README.md.
 *
 * A manifest gives:
 *   id         – the theme id, the same as the record id
 *   name       – the label in the "Theme / ..." pills
 *   themeColor – browser chrome colour (meta theme-color)
 *   fonts      – { href, faces } of one Google Fonts family, or null
 *   sleeve     – { paper, ink, accent, label, labelInk } for the record's sleeve and label
 *   levels     – { variant }: how the turntable screen draws the loudness trace
 */
import happiness from './themes/happiness/manifest.js'
import missinYouCrazy from './themes/missin-you-crazy/manifest.js'
import hipHopMix from './themes/hip-hop-mix/manifest.js'
import doomsday from './themes/doomsday/manifest.js'
import diSunog from './themes/di-sunog/manifest.js'
import corduroyDreams from './themes/corduroy-dreams/manifest.js'
import kapanganakan from './themes/kapanganakan/manifest.js'
import madTechnology from './themes/mad-technology/manifest.js'

export const THEME_DEFAULT = 'default'

const RECORD_THEMES = [happiness, missinYouCrazy, hipHopMix, doomsday, diSunog, corduroyDreams, kapanganakan, madTechnology]

/** The record themes' ids, in crate order. */
export const THEME_IDS = RECORD_THEMES.map((manifest) => manifest.id)

const themes = {
  [THEME_DEFAULT]: {
    id: THEME_DEFAULT,
    name: 'Default',
    themeColor: '#F4F1EA',
    fonts: null,
    sleeve: null,
    levels: { variant: 'area' },
  },
  ...Object.fromEntries(RECORD_THEMES.map((manifest) => [manifest.id, manifest])),
}

export default themes
