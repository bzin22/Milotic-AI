import { useAtomValue } from 'jotai'
import { CloudSun, Clock } from 'lucide-react'
import { currentLiveAdAtom, currentContextAtom } from '../store/atoms'
import { nextScheduledAdAtom } from '../store/selectors'
import { Button } from './ui/button'
import { toast } from 'sonner'

export function LivePreview() {
  const liveAd = useAtomValue(currentLiveAdAtom)
  const nextAd = useAtomValue(nextScheduledAdAtom)
  const context = useAtomValue(currentContextAtom)

  if (!liveAd) {
    return null
  }
  
  const getTimeUntil = (date: Date | undefined) => {
    if (!date) return null
    const now = new Date()
    const diff = date.getTime() - now.getTime()
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 60) {
      return `${minutes} min`
    }
    const hours = Math.floor(minutes / 60)
    return `${hours} hrs`
  }

  const nextUpTime = nextAd ? getTimeUntil(nextAd.scheduledFor) : null

  return (
    <div className="space-y-4">
      <div className="rounded-[32px] border border-black/10 bg-white/95 shadow-[0_32px_80px_rgba(15,23,42,0.08)] backdrop-blur-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-black/40">Live now</p>
            <p className="mt-1 font-display text-lg font-semibold text-charcoal">Current Signage</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
            <span className="text-xs font-medium text-green-700">Live</span>
          </div>
        </div>

        <div className="space-y-6 bg-gradient-to-br from-charcoal via-graphite to-black px-6 pb-8 pt-10 text-white">
          <div className="flex flex-col gap-6 rounded-3xl bg-white/5 p-6 backdrop-blur">
              <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-black/10 shadow-inner mx-auto max-w-sm">
              <img
                src={liveAd.imageUrl}
                alt={liveAd.headline}
                  className="w-full aspect-[2/3] object-cover"
              />
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <p className="text-[11px] uppercase tracking-[0.32em] text-white/50">
                    Current sign output
                  </p>
                  <h2 className="mt-2 font-display text-4xl font-semibold">
                    {liveAd.headline}
                  </h2>
                </div>
                <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/30 bg-white/10 p-4 text-white/80 backdrop-blur">
                  <CloudSun className="h-8 w-8 text-amber" />
                  <p className="text-xs uppercase tracking-[0.28em] text-white/60">
                    {context.temperature}°F {context.weather}
                  </p>
                </div>
              </div>
              <p className="text-sm text-white/70">
                {liveAd.bodyText}
              </p>
            </div>

            <div className="grid gap-3 rounded-2xl bg-white px-5 py-4 text-sm text-charcoal shadow-lg">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                  Trigger
                </p>
                <span className="font-medium">
                  {liveAd.triggers.weather?.[0] || context.timeOfDay}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                  Audience
                </p>
                <span className="font-medium">
                  {liveAd.triggers.audience?.[0] || context.audience}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.26em] text-black/30">
                  CTA
                </p>
                <span className="font-medium">{liveAd.cta}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-white/10 p-4 text-sm text-white/80 backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.26em] text-white/50">
                  Performance Today
                </p>
                <div className="mt-2 flex gap-6">
                  <div>
                    <p className="text-xs text-white/60">Views</p>
                    <p className="font-display text-2xl font-semibold">{liveAd.performance?.views ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Scans</p>
                    <p className="font-display text-2xl font-semibold">{liveAd.performance?.scans ?? 0}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/60">Conversions</p>
                    <p className="font-display text-2xl font-semibold text-green-400">
                      {liveAd.performance?.conversions ?? 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {nextAd && (
        <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-white/90 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber/10">
              <Clock className="h-6 w-6 text-amber" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-amber">
                Next up • {nextUpTime}
              </p>
              <p className="mt-1 font-medium text-charcoal">{nextAd.headline}</p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.success('Override feature coming soon!')}
            className="rounded-full border border-black/20 hover:border-amber"
          >
            Override
          </Button>
        </div>
      )}
    </div>
  )
}
