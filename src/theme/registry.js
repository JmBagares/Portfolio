// One lazy chunk per record theme: theme-<id>-<hash>.js with its theme-<id>-<hash>.css. The paths are literal so the
// bundler can split them; nothing here runs until a loader is called (src/theme/loadTheme.js).
export const THEME_LOADERS = {
  happiness: () => import('./themes/happiness/theme-happiness.js'),
  'missin-you-crazy': () => import('./themes/missin-you-crazy/theme-missin-you-crazy.js'),
  'hip-hop-mix': () => import('./themes/hip-hop-mix/theme-hip-hop-mix.js'),
  doomsday: () => import('./themes/doomsday/theme-doomsday.js'),
  'di-sunog': () => import('./themes/di-sunog/theme-di-sunog.js'),
  'corduroy-dreams': () => import('./themes/corduroy-dreams/theme-corduroy-dreams.js'),
  kapanganakan: () => import('./themes/kapanganakan/theme-kapanganakan.js'),
  'mad-technology': () => import('./themes/mad-technology/theme-mad-technology.js'),
}
