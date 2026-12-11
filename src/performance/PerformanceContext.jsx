import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { readPerformanceProfile } from './profile'

const PerformanceContext = createContext(null)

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
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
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
