import { Sparkles, User } from 'lucide-react'
import { LocationSelector } from './LocationSelector'
import { RestaurantSelector } from './RestaurantSelector'

interface DashboardHeaderProps {
  title?: string
  subtitle?: string
  showAutoMode?: boolean
  showLocationSelector?: boolean
}

export function DashboardHeader({ 
  title = 'Dashboard', 
  subtitle, 
  showAutoMode = true,
  showLocationSelector = true 
}: DashboardHeaderProps) {
  return (
    <header className="relative z-[9998] flex items-center justify-between px-8 py-6 border-b border-black/10 bg-white/80 backdrop-blur">
      <div>
        <h1 className="font-display text-3xl font-semibold text-charcoal">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-black/60">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <RestaurantSelector />
        
        {showLocationSelector && <LocationSelector />}
        
        {showAutoMode && (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2 text-sm font-medium text-white shadow-lg">
              <Sparkles className="h-4 w-4 text-amber" />
              Auto
            </span>
          </div>
        )}
        
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-charcoal to-black/90 text-white shadow-lg transition-transform hover:scale-105"
          aria-label="User profile"
        >
          <User className="h-5 w-5" />
        </button>
      </div>
    </header>
  )
}

