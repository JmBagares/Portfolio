import seeYouAgainSong from '../assets/songs/SEE YOU AGAIN featuring Kali Uchis.mp3'
import nobodyKnowsSong from '../assets/songs/Russ - Nobody Knows (Official Audio).mp3'
import writeThisDownSong from '../assets/songs/write_this_down.mp3'
import seeYouAgainCover from '../assets/BG/SeeYouAgain.webp'
import nobodyKnowsCover from '../assets/BG/russ.jpg'
import writeThisDownCover from '../assets/BG/WritethisDownBG.webp'

/**
 * The crate. Each record's id is also the id of the theme it switches on
 * (see src/theme/themeConfig.js).
 *
 * To change a sleeve, replace its image in src/assets/BG and keep the
 * filename, or point `cover` at a new import.
 */
export const RECORDS = [
  {
    id: 'happiness',
    title: 'See You Again',
    artist: 'Tyler, The Creator feat. Kali Uchis',
    themeName: 'Happiness',
    src: seeYouAgainSong,
    cover: seeYouAgainCover,
    label: '#F09A54',
    labelInk: '#2A1608',
  },
  {
    id: 'missin-you-crazy',
    title: 'Nobody Knows',
    artist: 'Russ',
    themeName: "Missin' you crazy",
    src: nobodyKnowsSong,
    cover: nobodyKnowsCover,
    label: '#7A6EE6',
    labelInk: '#0D0B1E',
  },
  {
    id: 'hip-hop-mix',
    title: 'Write This Down',
    artist: '2Pac, Pop Smoke',
    themeName: 'Hip-hop mix',
    src: writeThisDownSong,
    cover: writeThisDownCover,
    label: '#8C8C8C',
    labelInk: '#0A0A0A',
  },
]

export function getRecord(id) {
  return RECORDS.find((record) => record.id === id) ?? null
}
