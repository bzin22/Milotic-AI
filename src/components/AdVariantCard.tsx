import { useState } from 'react'
import { Trash2, Eye, Sparkles, RefreshCw, X } from 'lucide-react'
import type { AdVariant, StoreBrand } from '../types/dashboard'
import { Button } from './ui/button'
import { toast } from 'sonner'
import { generateImageFromDescription } from '../services/aiService'
import { useSupabaseAdVariants } from '../hooks/useSupabaseAdVariants'

function buildOverlayGradient(color: string) {
  return `linear-gradient(to top, ${color}e6 0%, ${color}cc 60%, ${color}00 100%)`;
}

interface AdVariantCardProps {
  variant: AdVariant
  onPreview: (variant: AdVariant) => void
  storeBrand?: StoreBrand | null
}

export function AdVariantCard({ variant, onPreview, storeBrand }: AdVariantCardProps) {
  const { deleteVariant, setVariantLive, updateVariantStatus, updateVariant } = useSupabaseAdVariants()
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const isLive = variant.status === 'live'
  const isPublished = variant.status === 'published'
  
  // Use variant fonts if set, otherwise fall back to store brand fonts
  const titleFont = variant.titleFont || storeBrand?.settings?.titleFont || 'var(--font-display)'
  const bodyFont = variant.bodyFont || storeBrand?.settings?.bodyFont || 'inherit'

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteVariant(variant.id)
    } catch (error) {
      console.error('Delete failed:', error)
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const handleMakeLive = async () => {
    await setVariantLive(variant.id)
  }

  const getStatusInfo = () => {
    if (isLive) return { label: 'Live now', textColor: 'text-white', bgColor: 'bg-amber', borderColor: 'border-amber' }
    if (variant.status === 'scheduled') return { label: 'Scheduled', textColor: 'text-purple-700', bgColor: 'bg-purple-100/90', borderColor: 'border-purple-200' }
    if (isPublished) return { label: 'Published', textColor: 'text-green-700', bgColor: 'bg-green-100/90', borderColor: 'border-green-200' }
    return { label: 'Draft', textColor: 'text-black/60', bgColor: 'bg-white/90', borderColor: 'border-black/10' }
  }

  const statusInfo = getStatusInfo()

  const handleSetScheduled = async () => {
    // For demo purposes, set to scheduled status
    // In production, this would open a date/time picker
    const scheduledTime = new Date(Date.now() + 60 * 60 * 1000) // 1 hour from now
    await updateVariantStatus(variant.id, 'scheduled')
    await updateVariant(variant.id, { scheduledFor: scheduledTime })
  }

  const handleSetPublished = async () => {
    await updateVariantStatus(variant.id, 'published')
  }

  const handleSetDraft = async () => {
    await updateVariantStatus(variant.id, 'draft')
  }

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
    <div className={`
      group relative overflow-hidden rounded-3xl bg-white transition-all duration-300
      ${isLive 
        ? 'border border-amber shadow-lg' 
        : 'border border-black/10 hover:border-black/10 hover:shadow-lg hover:-translate-y-1'
      }
    `}>
      {/* Top Badge */}
      <div className="absolute right-2 top-2 z-20">
        <span className={`
          inline-flex items-center gap-1 px-2 py-1 rounded-full border backdrop-blur-sm
          text-[10px] uppercase tracking-[0.24em] font-medium shadow-md
          ${statusInfo.textColor} ${statusInfo.bgColor} ${statusInfo.borderColor}
        `}>
          <div className={`h-1 w-1 rounded-full ${isLive ? 'bg-white animate-pulse' : variant.status === 'scheduled' ? 'bg-purple-500' : isPublished ? 'bg-green-500' : 'bg-black/30'}`} />
          {statusInfo.label}
        </span>
      </div>

      {/* Image with Content Overlay - Using same structure as VariantOptionsModal */}
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-gradient-to-br from-black/5 to-black/10">
        {/* Inner container for display */}
        <div className="relative aspect-[2/3] overflow-hidden">
          <img
            src={variant.imageUrl}
            alt={variant.headline}
            className="absolute inset-0 h-full w-full object-cover"
          />
          
          {/* Content Overlay */}
          <div
            className="absolute inset-x-0 bottom-0 px-3 pt-8 pb-3"
            style={{ background: buildOverlayGradient(variant.backgroundColor) }}
          >
            <p
              className="font-display text-base font-semibold leading-snug line-clamp-2 mb-1"
              style={{ 
                color: variant.fontColor,
                fontFamily: titleFont
              }}
            >
              {variant.headline}
            </p>
            <p
              className="text-xs leading-snug line-clamp-2"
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
        
        {/* Regenerate Button Overlay */}
        {!isLive && (
          <button
            onClick={handleRegenerateImage}
            disabled={isRegenerating}
            className="absolute top-2 left-2 z-20 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm transition-all hover:bg-black/80 disabled:opacity-50"
            title="Regenerate image"
          >
            <RefreshCw className={`h-3 w-3 ${isRegenerating ? 'animate-spin' : ''}`} />
            {isRegenerating ? 'Generating...' : 'Regenerate'}
          </button>
        )}
      </div>

      {/* Actions Below Image */}
      <div className="p-2.5 bg-white space-y-1.5">
        <>
          {/* State Transition Controls */}
          {variant.status === 'draft' && (
            <>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={handleSetPublished}
                  className="flex-1 rounded-full bg-green-500 hover:bg-green-600 text-white h-7 text-[11px] font-medium"
                >
                  Publish
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSetScheduled}
                  className="flex-1 rounded-full h-7 text-[11px] font-medium"
                >
                  Schedule
                </Button>
              </div>
            </>
          )}

          {variant.status === 'published' && (
            <>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={handleMakeLive}
                  className="flex-1 rounded-full bg-gradient-to-br from-amber to-amber/80 text-white hover:scale-[1.02] h-7 text-[11px] font-medium shadow-md"
                >
                  <Sparkles className="mr-1 h-3 w-3" />
                  Make Live
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSetScheduled}
                  className="rounded-full h-7 px-2.5 text-[11px] font-medium"
                >
                  Schedule
                </Button>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleSetDraft}
                className="w-full rounded-full h-7 text-[11px] font-medium text-black/60"
              >
                To Draft
              </Button>
            </>
          )}

          {variant.status === 'scheduled' && (
            <>
              <Button
                size="sm"
                onClick={handleMakeLive}
                className="w-full rounded-full bg-gradient-to-br from-amber to-amber/80 text-white hover:scale-[1.02] h-7 text-[11px] font-medium shadow-md"
              >
                <Sparkles className="mr-1 h-3 w-3" />
                Make Live
              </Button>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSetPublished}
                  className="flex-1 rounded-full h-7 text-[11px] font-medium"
                >
                  Unschedule
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSetDraft}
                  className="flex-1 rounded-full h-7 text-[11px] font-medium text-black/60"
                >
                  Draft
                </Button>
              </div>
            </>
          )}

          {variant.status === 'live' && (
            <>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  onClick={handleSetPublished}
                  className="flex-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white h-7 text-[11px] font-medium"
                >
                  Take Offline
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSetScheduled}
                  className="rounded-full h-7 px-2.5 text-[11px] font-medium"
                >
                  Schedule
                </Button>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleSetDraft}
                className="w-full rounded-full h-7 text-[11px] font-medium text-black/60"
              >
                To Draft
              </Button>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onPreview(variant)}
              className="flex-1 rounded-full h-7 text-[11px] font-medium"
              disabled={isDeleting}
            >
              <Eye className="mr-1 h-3 w-3" />
              Preview
            </Button>
            
            {variant.status !== 'live' && (
              <>
                {!showDeleteConfirm ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="rounded-full hover:bg-red-50 hover:text-red-600 h-7 w-7 p-0"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="rounded-full bg-red-600 text-white hover:bg-red-700 h-7 px-2 text-[10px] font-medium"
                      title="Confirm delete"
                    >
                      {isDeleting ? 'Deleting...' : 'Confirm'}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setShowDeleteConfirm(false)}
                      disabled={isDeleting}
                      className="rounded-full h-7 w-7 p-0 text-[10px]"
                      title="Cancel"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
        </div>
    </div>
  )
}
