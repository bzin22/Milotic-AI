import { useAtomValue } from 'jotai'
import { Clock, RadioTower, MapPin } from 'lucide-react'
import { productsAtom, adVariantsAtom, locationDeploymentsAtom, allLocationsAtom } from '../store/atoms'
import { currentStoreBrandIdAtom } from '../store/selectors'
import { AiSuggestedAdsTimeline } from './AiSuggestedAdsTimeline'

function formatScheduledTime(date: Date | undefined) {
  if (!date) return 'Soon'
  
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  })
}

export function AdTimeline() {
  const products = useAtomValue(productsAtom)
  const adVariants = useAtomValue(adVariantsAtom)
  const deployments = useAtomValue(locationDeploymentsAtom)
  const locations = useAtomValue(allLocationsAtom)
  const storeBrandId = useAtomValue(currentStoreBrandIdAtom)

  // Get active deployments for current storeBrand
  const activeDeployments = deployments
    .filter(d => d.isActive)
    .slice(0, 3) // Show top 3

  // Get deployed ad variants
  const deployedAdIds = new Set(activeDeployments.map(d => d.adVariantId))
  const liveAds = adVariants.filter(v => deployedAdIds.has(v.id))

  // Get scheduled ads
  const now = new Date()
  const scheduledAds = adVariants
    .filter(v => {
      const isStoreBrand = !storeBrandId || v.storeBrandId === storeBrandId
      return isStoreBrand && v.status === 'scheduled' && v.scheduledFor && v.scheduledFor > now
    })
    .sort((a, b) => {
      if (!a.scheduledFor || !b.scheduledFor) return 0
      return a.scheduledFor.getTime() - b.scheduledFor.getTime()
    })

  const nextAd = scheduledAds[0] || null

  const getProductName = (productId: string) =>
    products.find((product) => product.id === productId)?.name ?? 'Unknown product'

  const getLocationName = (locationId: string) =>
    locations.find((location) => location.id === locationId)?.name ?? 'Unknown location'

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/95 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-black/40">Now</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-charcoal">Currently Live</h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-500/10 text-green-600">
            <RadioTower className="h-6 w-6" />
          </div>
        </div>

        {activeDeployments.length > 0 ? (
          <div className="mt-6 space-y-3 max-h-[280px] overflow-y-auto">
            {activeDeployments.map((deployment) => {
              const ad = liveAds.find(v => v.id === deployment.adVariantId)
              if (!ad) return null
              
              return (
                <div key={deployment.id} className="rounded-2xl border border-green-500/20 bg-green-500/5 p-3">
                  <div className="flex items-start gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-green-700 truncate">
                        {getLocationName(deployment.locationId)}
                      </p>
                    </div>
                  </div>
                  <p className="font-medium text-charcoal text-sm line-clamp-2">{ad.headline}</p>
                  <div className="flex items-center justify-between text-xs text-black/60 mt-2">
                    <span className="truncate">{getProductName(ad.productId)}</span>
                    <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-medium text-charcoal shadow ml-2 flex-shrink-0">
                      {ad.cta}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 text-sm text-black/60">
            No ads currently deployed. Deploy variants to locations to get started.
          </div>
        )}
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white/95 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-black/40">Next</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-charcoal">Scheduled</h3>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        {nextAd ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-black/40">Headline</p>
              <p className="mt-2 font-medium text-charcoal">{nextAd.headline}</p>
            </div>
            <div className="flex items-center justify-between text-sm text-black/60">
              <span>{getProductName(nextAd.productId)}</span>
              <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-charcoal shadow">
                {formatScheduledTime(nextAd.scheduledFor)}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 text-sm text-black/60">
            No upcoming ads scheduled. Schedule variants to see them here.
          </div>
        )}
      </div>

      <AiSuggestedAdsTimeline />
    </div>
  )
}
