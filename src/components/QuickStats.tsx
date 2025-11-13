import { useAtomValue } from 'jotai'
import { TrendingUp, Eye, Scan, MapPin } from 'lucide-react'
import { locationDeploymentsAtom } from '../store/atoms'
import { currentRestaurantLocationsAtom } from '../store/selectors'

export function QuickStats() {
  const deployments = useAtomValue(locationDeploymentsAtom)
  const locations = useAtomValue(currentRestaurantLocationsAtom)
  
  // Aggregate stats across all locations
  const activeDeployments = deployments.filter(d => d.isActive)
  const totalViews = activeDeployments.reduce((sum, d) => sum + (d.performance?.views ?? 0), 0)
  const totalScans = activeDeployments.reduce((sum, d) => sum + (d.performance?.scans ?? 0), 0)
  const totalConversions = activeDeployments.reduce((sum, d) => sum + (d.performance?.conversions ?? 0), 0)
  const conversionRate = totalScans > 0 ? (totalConversions / totalScans) * 100 : 0

  const statCards = [
    {
      label: 'Active Locations',
      value: locations.length,
      icon: MapPin,
      change: '',
      changeType: 'neutral' as const,
    },
    {
      label: 'Total Views',
      value: totalViews.toLocaleString(),
      icon: Eye,
      change: '+8.3%',
      changeType: 'positive' as const,
    },
    {
      label: 'Total Scans',
      value: totalScans.toLocaleString(),
      icon: Scan,
      change: '+15.2%',
      changeType: 'positive' as const,
    },
    {
      label: 'Conversion Rate',
      value: `${conversionRate.toFixed(1)}%`,
      icon: TrendingUp,
      change: '+5.8%',
      changeType: 'positive' as const,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="group relative overflow-hidden rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-black/40">
                  {card.label}
                </p>
                <p className="mt-3 font-display text-3xl font-semibold text-charcoal">
                  {card.value}
                </p>
                {card.change && (
                  <div className="mt-2 flex items-center gap-1">
                    <span
                      className={`text-xs font-medium ${
                        card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {card.change}
                    </span>
                    <span className="text-xs text-black/40">vs last week</span>
                  </div>
                )}
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-charcoal to-black/90 text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
