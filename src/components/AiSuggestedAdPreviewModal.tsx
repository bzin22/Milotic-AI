import { X, Check, RefreshCw } from 'lucide-react'
import type { AdVariant } from '../types/dashboard'
import { Button } from './ui/button'
import { useState } from 'react'
import { useSetAtom } from 'jotai'
import { adVariantsAtom } from '../store/atoms'
import { generateImageFromDescription } from '../services/geminiService'
import { toast } from 'sonner'
import { QRCodeSVG } from 'qrcode.react'

function buildOverlayGradient(color: string) {
  return `linear-gradient(to top, ${color}e6 0%, ${color}cc 60%, ${color}00 100%)`;
}

// Generate a deterministic UUID-like string from variant ID
function generateCtaId(variantId: string): string {
  // Simple hash function to convert variant ID to UUID format
  let hash1 = 0;
  let hash2 = 0;
  
  for (let i = 0; i < variantId.length; i++) {
    const char = variantId.charCodeAt(i);
    hash1 = ((hash1 << 5) - hash1) + char;
    hash1 = hash1 & hash1;
    hash2 = ((hash2 << 3) - hash2) + char * 3;
    hash2 = hash2 & hash2;
  }
  
  // Convert to hex strings
  const hex1 = Math.abs(hash1).toString(16).padStart(16, '0').slice(0, 16);
  const hex2 = Math.abs(hash2).toString(16).padStart(16, '0').slice(0, 16);
  
  // Format as UUID: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  return `${hex1.slice(0, 8)}-${hex1.slice(8, 12)}-4${hex1.slice(12, 15)}-${hex2.slice(0, 4)}-${hex2.slice(4, 16)}`;
}

interface AiSuggestedAdPreviewModalProps {
  variant: AdVariant | null
  onClose: () => void
  onApprove: (id: string) => void
  onReject: (id: string) => void
}

export function AiSuggestedAdPreviewModal({ 
  variant, 
  onClose, 
  onApprove, 
  onReject 
}: AiSuggestedAdPreviewModalProps) {
  const [isRegenerating, setIsRegenerating] = useState(false)
  const setAdVariants = useSetAtom(adVariantsAtom)
  
  if (!variant) return null

  const handleRegenerateImage = async () => {
    setIsRegenerating(true)
    try {
      const newImageUrl = await generateImageFromDescription(variant.imageDescription, '16:9')
      setAdVariants((prev) =>
        prev.map((v) => (v.id === variant.id ? { ...v, imageUrl: newImageUrl } : v))
      )
      toast.success('Image regenerated successfully!')
    } catch (error) {
      console.error('Failed to regenerate image:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to regenerate image')
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleApprove = () => {
    onApprove(variant.id)
    onClose()
  }

  const handleReject = () => {
    onReject(variant.id)
    onClose()
  }

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className="w-full max-w-lg max-h-[95vh] flex flex-col rounded-3xl border border-black/10 bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4 bg-white flex-shrink-0">
          <h2 className="font-display text-xl font-semibold text-charcoal">Preview Ad</h2>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6">
          {/* Large Ad Preview - Same design as card */}
          <div className="relative overflow-hidden rounded-2xl shadow-xl mb-6">
            <div className="relative aspect-[2/3]">
              <img
                src={variant.imageUrl}
                alt={variant.headline}
                className="absolute inset-0 h-full w-full object-cover"
              />
              
              {/* Content Overlay - Same as card design */}
              <div
                className="absolute inset-x-0 bottom-0 px-8 pt-16 pb-8"
                style={{ background: buildOverlayGradient(variant.backgroundColor) }}
              >
                <p
                  className="font-display text-3xl font-semibold leading-tight mb-3"
                  style={{ color: variant.fontColor }}
                >
                  {variant.headline}
                </p>
                
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <p
                      className="text-base leading-relaxed mb-4"
                      style={{ color: variant.fontColor, opacity: 0.95 }}
                    >
                      {variant.bodyText}
                    </p>
                    <p
                      className="text-sm font-medium uppercase tracking-wider"
                      style={{ color: variant.fontColor, opacity: 0.9 }}
                    >
                      {variant.cta}
                    </p>
                  </div>

                  {/* QR Code */}
                  {variant.cta && (
                    <div className="flex-shrink-0">
                      <div className="bg-white p-2 rounded-lg shadow-lg">
                        <QRCodeSVG 
                          value={`${window.location.origin}/cta/${generateCtaId(variant.id)}`}
                          size={64}
                          level="M"
                          includeMargin={false}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Regenerate Button */}
              <button
                onClick={handleRegenerateImage}
                disabled={isRegenerating}
                className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-all hover:bg-black/80 disabled:opacity-50 z-10"
                title="Regenerate image"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                {isRegenerating ? 'Generating...' : 'Regenerate'}
              </button>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber/30 bg-amber/5 p-4 text-sm leading-relaxed text-charcoal">
              <p className="text-[10px] uppercase tracking-[0.26em] text-black/40 mb-2">
                Why this works
              </p>
              <p>{variant.rationale}</p>
            </div>

            {/* Trigger Information */}
            {(variant.triggers.weather?.length || variant.triggers.timeOfDay?.length || variant.triggers.audience?.length) && (
              <div className="rounded-2xl bg-black/5 p-4 space-y-2 text-sm">
                <p className="text-[10px] uppercase tracking-[0.26em] text-black/40 mb-2">
                  Trigger Conditions
                </p>
                
                {variant.triggers.weather && variant.triggers.weather.length > 0 && (
                  <div className="flex items-start gap-2">
                    <span className="text-black/60 min-w-[80px]">Weather:</span>
                    <span className="text-charcoal font-medium">
                      {variant.triggers.weather.join(', ')}
                    </span>
                  </div>
                )}
                
                {variant.triggers.timeOfDay && variant.triggers.timeOfDay.length > 0 && (
                  <div className="flex items-start gap-2">
                    <span className="text-black/60 min-w-[80px]">Time:</span>
                    <span className="text-charcoal font-medium">
                      {variant.triggers.timeOfDay.join(', ')}
                    </span>
                  </div>
                )}
                
                {variant.triggers.audience && variant.triggers.audience.length > 0 && (
                  <div className="flex items-start gap-2">
                    <span className="text-black/60 min-w-[80px]">Audience:</span>
                    <span className="text-charcoal font-medium">
                      {variant.triggers.audience.join(', ')}
                    </span>
                  </div>
                )}

                {variant.triggers.temperature && (variant.triggers.temperature.min !== undefined || variant.triggers.temperature.max !== undefined) && (
                  <div className="flex items-start gap-2">
                    <span className="text-black/60 min-w-[80px]">Temperature:</span>
                    <span className="text-charcoal font-medium">
                      {variant.triggers.temperature.min ?? 'Any'}° - {variant.triggers.temperature.max ?? 'Any'}°{' '}
                      {variant.triggers.temperature.unit === 'celsius' ? 'C' : 'F'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 border-t border-black/10 px-6 py-4 bg-white flex-shrink-0">
          <Button
            onClick={handleReject}
            variant="secondary"
            className="flex-1 rounded-full h-10 text-sm font-medium hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          >
            <X className="mr-2 h-4 w-4" />
            Reject
          </Button>
          <Button
            onClick={handleApprove}
            className="flex-1 rounded-full bg-green-500 hover:bg-green-600 text-white h-10 text-sm font-medium shadow-md"
          >
            <Check className="mr-2 h-4 w-4" />
            Approve
          </Button>
        </div>
      </div>
    </div>
  )
}
