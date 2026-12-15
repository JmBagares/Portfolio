import themes from '../theme/themeConfig.js'
import seeYouAgainSong from '../assets/songs/see-you-again.mp3'
import nobodyKnowsSong from '../assets/songs/nobody-knows.mp3'
import writeThisDownSong from '../assets/songs/write-this-down.mp3'
import doomsdaySong from '../assets/songs/doomsday.mp3'
import diSunogSong from '../assets/songs/di-sunog.mp3'
import corduroyDreamsSong from '../assets/songs/corduroy-dreams.mp3'
import kapanganakanSong from '../assets/songs/kapanganakan.mp3'
import madTechnologySong from '../assets/songs/mad-technology.mp3'
import seeYouAgainCover from '../assets/BG/SeeYouAgain.webp'
import nobodyKnowsCover from '../assets/BG/russ.jpg'
import writeThisDownCover from '../assets/BG/WritethisDownBG.webp'
import doomsdayCover from '../assets/BG/doomsday.webp'
import diSunogCover from '../assets/BG/di-sunog.webp'
import corduroyDreamsCover from '../assets/BG/corduroy-dreams.webp'
import kapanganakanCover from '../assets/BG/kapanganakan.webp'
import madTechnologyCover from '../assets/BG/mad-technology.webp'

/**
 * The crate, in order. Each record's id is also the id of the theme it
 * switches on, which lives in src/theme/themes/<id>/: the theme's manifest.js
 * gives the record its theme name and its sleeve and label colours. Every
 * record's sleeve image (its cover) is in src/assets/BG.
 */
function record(id, title, artist, src, cover) {
  const { name, sleeve } = themes[id]

  return {
    id,
    title,
    artist,
    themeName: name,
    src,
    cover,
    label: sleeve.label,
    labelInk: sleeve.labelInk,
    sleeve,
  }
}

export const RECORDS = [
  record('happiness', 'See You Again', 'Tyler, The Creator feat. Kali Uchis', seeYouAgainSong, seeYouAgainCover),
  record('missin-you-crazy', 'Nobody Knows', 'Russ', nobodyKnowsSong, nobodyKnowsCover),
  record('hip-hop-mix', 'Write This Down', '2Pac, Pop Smoke', writeThisDownSong, writeThisDownCover),
  record('doomsday', 'Doomsday', 'MF DOOM feat. Pebbles The Invisible Girl', doomsdaySong, doomsdayCover),
  record('di-sunog', 'Di Sunog', 'Illustrado', diSunogSong, diSunogCover),
  record('corduroy-dreams', 'Corduroy Dreams', 'Rex Orange County', corduroyDreamsSong, corduroyDreamsCover),
  record('kapanganakan', 'Kapanganakan', 'Emar Industriya', kapanganakanSong, kapanganakanCover),
  record('mad-technology', 'Mad Technology', 'CZARFACE, Frankie Pulitzer & Method Man', madTechnologySong, madTechnologyCover),
]

export function getRecord(id) {
  return RECORDS.find((record) => record.id === id) ?? null
}
