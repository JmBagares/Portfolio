import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const PerformanceContext = createContext(null)

function getConnection() {
  return navigator.connection || navigator.mozConnection || navigator.webkitConnection
}

function readPerformanceProfile() {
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

  const connection = getConnection()
  const effectiveType = connection?.effectiveType
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = connection?.saveData === true
  const slowConnection = ['slow-2g', '2g', '3g'].includes(effectiveType)
  const lowMemory = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4
  const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4

  return {
    isConstrained: reducedMotion || saveData || slowConnection || lowMemory || lowCpu,
    reducedMotion,
    saveData,
    slowConnection,
    lowMemory,
    lowCpu,
  }
}

// Context and provider intentionally share one public performance API.
// eslint-disable-next-line react-refresh/only-export-components
export function usePerformanceMode() {
  const context = useContext(PerformanceContext)

  if (!context) {
    throw new Error('usePerformanceMode must be used inside <PerformanceProvider>')
  }

  return context
}

export function PerformanceProvider({ children }) {
  const [profile, setProfile] = useState(readPerformanceProfile)

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = getConnection()
    const updateProfile = () => setProfile(readPerformanceProfile())

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', updateProfile)
    } else {
      motionQuery.addListener(updateProfile)
    }

    connection?.addEventListener?.('change', updateProfile)

    return () => {
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', updateProfile)
      } else {
        motionQuery.removeListener(updateProfile)
      }

      connection?.removeEventListener?.('change', updateProfile)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.performance = profile.isConstrained ? 'lite' : 'full'
  }, [profile.isConstrained])

  const value = useMemo(() => profile, [profile])

  return (
    <PerformanceContext.Provider value={value}>
      {children}
    </PerformanceContext.Provider>
  )
}
