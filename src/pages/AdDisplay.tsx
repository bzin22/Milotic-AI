import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAtomValue } from 'jotai'
import { adVariantsAtom } from '../store/atoms'
import type { AdVariant } from '../types/dashboard'

/**
 * Full-screen ad display page for Raspberry Pi kiosk mode.
 * 
 * This page shows ONLY the ad with no UI chrome - designed to be
 * displayed on customer-facing screens via Chromium kiosk.
 * 
 * URL: /display/:deviceId
 */
export default function AdDisplay() {
  const { deviceId } = useParams<{ deviceId: string }>()
  const adVariants = useAtomValue(adVariantsAtom)
  const [currentAd, setCurrentAd] = useState<AdVariant | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    // For now, show the first ad variant (or implement device-specific logic)
    // In production, this would fetch the ad assigned to this specific device
    if (adVariants.length > 0) {
      // Simulate fetching ad for this device
      // In real implementation, query Supabase: device_ads table filtered by deviceId
      const assignedAd = adVariants[0]
      
      if (currentAd?.id !== assignedAd.id) {
        // Trigger transition
        setIsTransitioning(true)
        setTimeout(() => {
          setCurrentAd(assignedAd)
          setIsTransitioning(false)
        }, 300)
      } else {
        setCurrentAd(assignedAd)
      }
    }
  }, [adVariants, deviceId, currentAd?.id])

  // TODO: Add Supabase real-time subscription to listen for ad changes
  // useEffect(() => {
  //   const subscription = supabase
  //     .channel(`device-ads:${deviceId}`)
  //     .on('postgres_changes', {
  //       event: 'UPDATE',
  //       schema: 'public',
  //       table: 'device_ads',
  //       filter: `device_id=eq.${deviceId}`
  //     }, (payload) => {
  //       // Fetch new ad and update currentAd
  //     })
  //     .subscribe()
  //   
  //   return () => {
  //     subscription.unsubscribe()
  //   }
  // }, [deviceId])

  if (!currentAd) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gradient-to-br from-charcoal via-graphite to-black">
        <div className="text-center">
          <div className="mb-4 h-16 w-16 animate-spin rounded-full border-4 border-white/20 border-t-white mx-auto" />
          <h1 className="font-display text-4xl font-semibold text-white animate-pulse">
            Reframe
          </h1>
          <p className="mt-2 text-lg text-white/60">
            Waiting for content...
          </p>
          <p className="mt-4 text-sm text-white/40">
            Device: {deviceId}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="relative h-screen w-screen overflow-hidden bg-black"
      style={{ cursor: 'none' }} // Hide cursor in kiosk mode
    >
      {/* Main ad display */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          isTransitioning ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* Full-screen image */}
        <img
          src={currentAd.imageUrl}
          alt={currentAd.headline}
          className="h-full w-full object-cover"
          style={{ imageRendering: 'crisp-edges' }}
        />

        {/* Text overlay with dynamic colors */}
        <div 
          className="absolute inset-x-0 bottom-0 p-12"
          style={{
            background: `linear-gradient(to top, ${currentAd.backgroundColor}f0, ${currentAd.backgroundColor}99, ${currentAd.backgroundColor}66, transparent)`
          }}
        >
          <div className="mx-auto max-w-7xl">
            <h1 
              className="font-display text-6xl font-bold drop-shadow-2xl"
              style={{ color: currentAd.fontColor }}
            >
              {currentAd.headline}
            </h1>
            {currentAd.bodyText && (
              <p 
                className="mt-4 text-2xl drop-shadow-xl"
                style={{ color: currentAd.fontColor, opacity: 0.95 }}
              >
                {currentAd.bodyText}
              </p>
            )}
            {currentAd.cta && (
              <div 
                className="mt-6 inline-block rounded-full px-8 py-4 text-xl font-semibold shadow-2xl"
                style={{ 
                  backgroundColor: currentAd.fontColor,
                  color: currentAd.backgroundColor 
                }}
              >
                {currentAd.cta}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Device ID indicator (only visible in dev, hidden in production) */}
      {import.meta.env.DEV && (
        <div className="absolute top-4 left-4 rounded-lg bg-black/50 px-3 py-2 text-xs text-white/60 backdrop-blur">
          Device: {deviceId} | Ad: {currentAd.id}
        </div>
      )}
    </div>
  )
}

