import type { ReactNode } from 'react'

interface PortraitCardProps {
  imageUrl: string
  imageAlt: string
  topBadge?: ReactNode
  overlayContent: ReactNode
  actionButtons?: ReactNode
  midOverlay?: ReactNode
  className?: string
  isHighlighted?: boolean
}

export function PortraitCard({
  imageUrl,
  imageAlt,
  topBadge,
  overlayContent,
  actionButtons,
  midOverlay,
  className = '',
  isHighlighted = false,
}: PortraitCardProps) {
  return (
    <div className={`
      group relative overflow-hidden rounded-3xl bg-white transition-all duration-300
      ${isHighlighted 
        ? 'border border-amber shadow-lg' 
        : 'border border-black/10 hover:border-black/10 hover:shadow-lg hover:-translate-y-1'
      }
      ${className}
    `}>
      {/* Top Badge */}
      {topBadge && (
        <div className="absolute right-2 top-2 z-20">
          {topBadge}
        </div>
      )}

      {/* Image with Content Overlay */}
      <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-black/5 to-black/10">
        <img
          src={imageUrl}
          alt={imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            const img = e.currentTarget
            if (img.src.endsWith('/placeholder.svg')) return
            img.src = '/placeholder.svg'
          }}
        />
        
        {/* Mid Overlay (for out of stock, etc) */}
        {midOverlay}

        {/* Content Overlay at Bottom */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-12 pb-2 px-3">
          {overlayContent}
        </div>
      </div>

      {/* Actions Below Image */}
      {actionButtons && (
        <div className="p-2.5 bg-white space-y-1.5">
          {actionButtons}
        </div>
      )}
    </div>
  )
}

