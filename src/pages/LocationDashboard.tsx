import { useAtomValue } from 'jotai';
import { MapPin, TrendingUp, Eye, Target, Zap } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { SignFaceManager } from '../components/SignFaceManager';
import { NearbyEvents } from '../components/NearbyEvents';
import { useInitializeMockData } from '../hooks/useInitializeMockData';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { selectedLocationAtom, currentContextAtom } from '../store/atoms';
import { locationStatsAtom } from '../store/selectors';

/**
 * Location-specific dashboard showing deployed ads and nearby events
 * Example: Blue Bottle @ Madison Square Garden with Knicks game context
 */
export function LocationDashboard() {
  useInitializeMockData();
  useInitializeLocationData();

  const location = useAtomValue(selectedLocationAtom);
  const stats = useAtomValue(locationStatsAtom);
  const context = useAtomValue(currentContextAtom);

  if (!location) {
    return (
      <DashboardLayout 
        title="Location Dashboard" 
        subtitle="Select a location to view details"
        showLocationSelector={true}
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <MapPin className="h-16 w-16 text-black/20 mx-auto mb-4" />
            <p className="text-black/60">Please select a location from the dropdown above</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Location Dashboard" 
      subtitle={`Performance and insights for ${location.name}`}
      showAutoMode={false}
      showLocationSelector={true}
    >
      <div className="p-8 space-y-6">
        {/* Location Header Card */}
        <div className="rounded-3xl border border-black/10 bg-gradient-to-br from-white to-gray-50/50 p-6 backdrop-blur">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-amber" />
                <h2 className="font-display text-2xl font-semibold text-charcoal">
                  {location.name}
                </h2>
              </div>
              <p className="mt-2 text-sm text-black/60">{location.address}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                  {location.displayId}
                </span>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                  Active
                </span>
              </div>
            </div>
            
            {/* Current Context */}
            <div className="rounded-2xl border border-black/10 bg-white/80 p-4">
              <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-2">
                Current Context
              </p>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-black/60">Weather:</span>
                  <span className="font-medium text-charcoal capitalize">{context.weather}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-black/60">Temp:</span>
                  <span className="font-medium text-charcoal">{context.temperature}°F</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-black/60">Traffic:</span>
                  <span className={`font-medium capitalize ${
                    context.footTraffic === 'high' ? 'text-green-600' :
                    context.footTraffic === 'medium' ? 'text-blue-600' :
                    'text-gray-600'
                  }`}>
                    {context.footTraffic}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Stats */}
        <div className="grid gap-6 md:grid-cols-4">
          <div className="rounded-2xl border border-black/10 bg-white/90 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-black/60">Total Views</p>
                <p className="font-display text-2xl font-semibold text-charcoal">
                  {stats.totalViews.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white/90 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Target className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-black/60">Total Scans</p>
                <p className="font-display text-2xl font-semibold text-charcoal">
                  {stats.totalScans.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white/90 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-black/60">Conversions</p>
                <p className="font-display text-2xl font-semibold text-charcoal">
                  {stats.totalConversions.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white/90 p-5 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                <Zap className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-black/60">Conv. Rate</p>
                <p className="font-display text-2xl font-semibold text-charcoal">
                  {stats.conversionRate.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-[1.2fr,1fr]">
          {/* Sign Face Manager - Shows signs with dual faces */}
          <SignFaceManager />

          {/* Nearby Events */}
          <NearbyEvents />
        </div>
      </div>
    </DashboardLayout>
  );
}

