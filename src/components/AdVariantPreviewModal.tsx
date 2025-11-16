import { useState } from 'react'
import { X, ZoomIn, RefreshCw, Palette } from 'lucide-react'
import type { AdVariant, StoreBrand } from '../types/dashboard'
import { useAtomValue } from 'jotai'
import { developerModeAtom, currentStoreBrandAtom } from '../store/atoms'
import { generateImageFromDescription } from '../services/geminiService'
import { toast } from 'sonner'
import { Switch } from './ui/switch'
import { useSupabaseAdVariants } from '../hooks/useSupabaseAdVariants'

function buildOverlayGradient(color: string) {
  return `linear-gradient(to top, ${color}e6 0%, ${color}cc 60%, ${color}00 100%)`;
}

interface AdVariantPreviewModalProps {
  variant: AdVariant | null
  onClose: () => void
  storeBrand?: StoreBrand | null
}

export function AdVariantPreviewModal({ variant, onClose, storeBrand: propStoreBrand }: AdVariantPreviewModalProps) {
  const [showImageExpanded, setShowImageExpanded] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [screenshotMode, setScreenshotMode] = useState(false)
  const { updateVariant } = useSupabaseAdVariants()
  const developerMode = useAtomValue(developerModeAtom)
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom)
  
  // Use prop storeBrand if provided, otherwise use current store brand from atom
  const storeBrand = propStoreBrand || currentStoreBrand
  
  if (!variant) return null
  
  // Use variant fonts if set, otherwise fall back to store brand fonts
  const titleFont = variant.titleFont || storeBrand?.settings?.titleFont || 'var(--font-display)'
  const bodyFont = variant.bodyFont || storeBrand?.settings?.bodyFont || 'inherit'

  const handleRegenerateImage = async () => {
    setIsRegenerating(true)
    try {
      const newImageUrl = await generateImageFromDescription(variant.imageDescription, '16:9')
      await updateVariant(variant.id, { imageUrl: newImageUrl })
      toast.success('Image regenerated successfully!')
    } catch (error) {
      console.error('Failed to regenerate image:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to regenerate image')
    } finally {
      setIsRegenerating(false)
    }
  }

  return (
    <>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose()
          }
        }}
      >
        <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[32px] border border-black/10 bg-white shadow-xl overflow-hidden">
          {/* Fixed Header */}
          <div className="flex items-center justify-between border-b border-black/10 px-6 py-4 bg-white flex-shrink-0">
            <h2 className="font-display text-2xl font-semibold text-charcoal">Preview</h2>
            <div className="flex items-center gap-3">
              {developerMode && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-charcoal/60">Screenshot Mode</span>
                  <Switch
                    checked={screenshotMode}
                    onCheckedChange={setScreenshotMode}
                  />
                </div>
              )}
              <button
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto flex-1">
            <div className="space-y-6 bg-gradient-to-br from-charcoal via-graphite to-black px-8 py-10 text-white">
              <div className="flex flex-col gap-6 rounded-3xl bg-white/5 p-6 backdrop-blur">
                <div className={`relative group overflow-hidden border border-white/20 bg-black/10 shadow-inner mx-auto w-full max-w-sm ${screenshotMode ? '' : 'rounded-3xl'}`}>
                  <div className="relative w-full aspect-[2/3]">
                    <img
                      src={variant.imageUrl}
                      alt={variant.headline}
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(e) => {
                        const img = e.currentTarget
                        if (img.src.endsWith('/placeholder.svg')) return
                        img.src = '/placeholder.svg'
                      }}
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 p-4"
                      style={{ background: buildOverlayGradient(variant.backgroundColor) }}
                    >
                      <p
                        className="font-display text-lg font-semibold leading-tight line-clamp-2"
                        style={{ 
                          color: variant.fontColor,
                          fontFamily: titleFont
                        }}
                      >
                        {variant.headline}
                      </p>
                      <p
                        className="mt-1 text-sm line-clamp-2"
                        style={{ 
                          color: variant.fontColor, 
                          opacity: 0.9,
                          fontFamily: bodyFont
                        }}
                      >
                        {variant.bodyText}
                      </p>
                    </div>
                  </div>
                  {!screenshotMode && (
                    <>
                      <button
                        onClick={() => setShowImageExpanded(true)}
                        className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-all hover:bg-black/80 hover:scale-110 z-30"
                        title="View full size"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        onClick={handleRegenerateImage}
                        disabled={isRegenerating}
                        className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-all hover:bg-black/80 disabled:opacity-50 z-30"
                        title="Regenerate image"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                        {isRegenerating ? 'Generating...' : 'Regenerate'}
                      </button>
                    </>
                  )}
                </div>

            <div className="grid gap-3 rounded-2xl bg-white px-5 py-4 text-sm text-charcoal shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                  CTA
                </p>
                <span className="font-medium">{variant.cta}</span>
              </div>

              {/* Color Swatches */}
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30 flex items-center gap-1">
                  <Palette className="h-3 w-3" />
                  Colors
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-6 w-6 rounded-md border border-black/10 shadow-sm"
                      style={{ backgroundColor: variant.backgroundColor }}
                      title={`Background: ${variant.backgroundColor}`}
                    />
                    <span className="text-xs text-black/50">{variant.backgroundColor}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-6 w-6 rounded-md border border-black/10 shadow-sm"
                      style={{ backgroundColor: variant.fontColor }}
                      title={`Font: ${variant.fontColor}`}
                    />
                    <span className="text-xs text-black/50">{variant.fontColor}</span>
                  </div>
                </div>
              </div>

              {/* Image Description */}
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30 mb-2">
                  Image Description
                </p>
                <p className="text-xs text-black/60 leading-relaxed">
                  {variant.imageDescription}
                </p>
              </div>

              {variant.triggers.weather && (
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                    Weather Triggers
                  </p>
                  <span className="font-medium">{variant.triggers.weather.join(', ')}</span>
                </div>
              )}
              {variant.triggers.timeOfDay && (
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                    Time of Day
                  </p>
                  <span className="font-medium">{variant.triggers.timeOfDay.join(', ')}</span>
                </div>
              )}
              {variant.triggers.audience && (
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                    Audience
                  </p>
                  <span className="font-medium">{variant.triggers.audience.join(', ')}</span>
                </div>
              )}
            </div>
          </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-size Image Modal */}
      {showImageExpanded && (
        <div 
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          onClick={() => setShowImageExpanded(false)}
        >
          <button
            onClick={() => setShowImageExpanded(false)}
            className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-all hover:bg-white/20 hover:scale-110 z-50"
            title="Close"
          >
            <X className="h-6 w-6" />
          </button>

          <div className="relative">
            <img
              src={variant.imageUrl}
              alt={variant.headline}
              className="max-h-[90vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
              onError={(e) => {
                const img = e.currentTarget
                if (img.src.endsWith('/placeholder.svg')) return
                img.src = '/placeholder.svg'
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  )
}
