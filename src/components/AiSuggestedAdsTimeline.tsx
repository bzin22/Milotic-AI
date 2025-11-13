import { useAtomValue } from 'jotai'
import { adVariantsAtom, allLocationsAtom } from '../store/atoms'
import { useAdVariants } from '../hooks/useAdVariants'
import { Sparkles, Eye, Clock, MapPin } from 'lucide-react'
import type { AdVariant } from '../types/dashboard'
import { useState, type MouseEvent } from 'react'
import { AiSuggestedAdPreviewModal } from './AiSuggestedAdPreviewModal'

// Helper to suggest a time based on triggers
function getSuggestedTime(variant: AdVariant): string {
  const now = new Date()
  const triggers = variant.triggers
  
  if (triggers.timeOfDay && triggers.timeOfDay.length > 0) {
    const timeOfDay = triggers.timeOfDay[0]
    let hours = 12
    
    switch (timeOfDay) {
      case 'morning':
        hours = 8
        break
      case 'lunch':
        hours = 12
        break
      case 'afternoon':
        hours = 15
        break
      case 'evening':
        hours = 18
        break
      case 'night':
        hours = 20
        break
    }
    
    const suggestedDate = new Date(now)
    suggestedDate.setHours(hours, 0, 0, 0)
    
    // If time has passed today, suggest tomorrow
    if (suggestedDate < now) {
      suggestedDate.setDate(suggestedDate.getDate() + 1)
    }
    
    return suggestedDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }
  
  return 'Next available'
}

// Helper to suggest a location based on triggers
function getSuggestedLocation(_variant: AdVariant, locations: any[]): string {
  if (locations.length === 0) return 'All locations'
  
  // For now, suggest the first active location
  // In production, this could be more sophisticated based on triggers, performance, etc.
  const activeLocations = locations.filter(l => l.isActive)
  if (activeLocations.length > 0) {
    return activeLocations[0].name
  }
  
  return locations[0]?.name || 'All locations'
}

export function AiSuggestedAdsTimeline() {
  const variants = useAtomValue(adVariantsAtom)
  const locations = useAtomValue(allLocationsAtom)
  const { publishVariant, rejectVariant } = useAdVariants()
  const [previewVariant, setPreviewVariant] = useState<AdVariant | null>(null)

  // Get all draft variants (AI suggestions)
  const draftVariants = variants.filter((v) => v.status === 'draft')

  const openPreview = (variant: AdVariant) => {
    setPreviewVariant(variant)
  }

  const handlePreviewIconClick = (variant: AdVariant, e: MouseEvent) => {
    e.stopPropagation()
    openPreview(variant)
  }

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/95 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-black/40">AI Generated</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-charcoal">Suggested Ads</h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber/10 text-amber">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        {draftVariants.length > 0 ? (
          <div className="mt-6 space-y-3 max-h-[280px] overflow-y-auto">
            {draftVariants.map((variant) => (
              <div
                key={variant.id}
                onClick={() => openPreview(variant)}
                className="rounded-2xl border border-amber/20 bg-amber/5 p-3 cursor-pointer transition-all hover:bg-amber/10 hover:border-amber/30"
              >
                <div className="space-y-2">
                  <div className="flex gap-3">
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl shadow-sm">
                      <img
                        src={variant.imageUrl}
                        alt={variant.headline}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-charcoal text-sm truncate flex-1">
                          {variant.headline}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => handlePreviewIconClick(variant, e)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/60 bg-white/80 text-amber shadow-sm transition hover:bg-white hover:border-amber/40 flex-shrink-0"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-black/60">
                        <Clock className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{getSuggestedTime(variant)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-black/60">
                        <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="truncate">{getSuggestedLocation(variant, locations)}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-black/60 leading-relaxed line-clamp-2">
                    {variant.rationale}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 text-sm text-black/60">
            No AI suggestions pending. Generate new variants to get AI recommendations.
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewVariant && (
        <AiSuggestedAdPreviewModal
          variant={previewVariant}
          onClose={() => setPreviewVariant(null)}
          onApprove={publishVariant}
          onReject={rejectVariant}
        />
      )}
    </>
  )
}
