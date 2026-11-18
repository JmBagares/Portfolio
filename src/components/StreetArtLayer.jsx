import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useTheme } from '../theme/ThemeContext'
import { usePerformanceMode } from '../performance/PerformanceContext'
import { sectionMediaByTheme } from '../theme/themeMedia'

function DecorativeVideo({ src }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined

    let isVisible = false
    const syncPlayback = () => {
      if (isVisible && !document.hidden) {
        if (!video.src) {
          video.src = src
        }
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }

    let observer
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting
        syncPlayback()
      }, { rootMargin: '180px' })
      observer.observe(video)
    } else {
      isVisible = true
      syncPlayback()
    }

    document.addEventListener('visibilitychange', syncPlayback)

    return () => {
      document.removeEventListener('visibilitychange', syncPlayback)
      observer?.disconnect()
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [src])

  return (
    <video
      ref={videoRef}
      className="section-media__video"
      loop
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      draggable={false}
    />
  )
}

export default function StreetArtLayer({ sectionId }) {
  const { themeId } = useTheme()
  const { isConstrained } = usePerformanceMode()
  const posters = sectionMediaByTheme[themeId]?.[sectionId] ?? []
  const layerRef = useRef(null)

  if (isConstrained || !posters.length) {
    return null
  }

  return (
    <div ref={layerRef} className="section-media-layer" aria-hidden="true">
      {posters.map((poster, index) => (
        <motion.figure
          key={poster.id}
          className={`${poster.className} section-media--draggable`}
          data-decoration-kind={poster.kind}
          drag
          dragConstraints={layerRef}
          dragElastic={0.18}
          dragMomentum={false}
          dragTransition={{ bounceStiffness: 420, bounceDamping: 28 }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          whileDrag={{ scale: 1.05, zIndex: 8, cursor: 'grabbing' }}
          transition={{
            opacity: { duration: 0.45, delay: 0.08 * index },
            scale: { duration: 0.45, delay: 0.08 * index },
          }}
        >
          <motion.div
            initial={{ y: 12, rotate: 0 }}
            animate={poster.animate}
            transition={{
              y: { duration: 11 + index, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 13 + index, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <div className={`section-media__frame section-media__frame--${poster.frameVariant}`}>
              {poster.kind === 'video' ? (
                <DecorativeVideo src={poster.src} />
              ) : (
                <img className="section-media__image" src={poster.src} alt="" draggable={false} loading="lazy" decoding="async" />
              )}
            </div>
          </motion.div>
        </motion.figure>
      ))}
    </div>
  )
}
