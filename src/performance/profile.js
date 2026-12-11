/**
 * Decides between the full and the lite motion profile from the device and
 * the visitor's settings.
 *
 * vite.config.js turns this function into an inline <head> script with
 * toString(), so the profile is on <html> before the first paint. That is
 * why it must stay self-contained: no imports, and nothing from outside
 * the function body.
 *
 * Memory and CPU count as low at 2 or below. Safari reports 4 cores on
 * every iPhone and most Android phones report 4 GB, so a higher limit
 * would put nearly every phone on the lite profile.
 */
export function readPerformanceProfile() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isConstrained: false,
      reducedMotion: false,
      saveData: false,
      slowConnection: false,
      lowMemory: false,
      lowCpu: false,
    }
  }

  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  const effectiveType = connection?.effectiveType
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = connection?.saveData === true
  const slowConnection = ['slow-2g', '2g', '3g'].includes(effectiveType)
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2
  const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2

  return {
    isConstrained: reducedMotion || saveData || slowConnection || lowMemory || lowCpu,
    reducedMotion,
    saveData,
    slowConnection,
    lowMemory,
    lowCpu,
  }
}
