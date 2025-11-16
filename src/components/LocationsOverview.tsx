import { useAtomValue, useSetAtom } from 'jotai';
import { MapPin, TrendingUp, Target, Eye } from 'lucide-react';
import { currentStoreBrandLocationsAtom } from '../store/selectors';
import { locationDeploymentsAtom, selectedLocationAtom } from '../store/atoms';
import { useNavigate } from 'react-router-dom';
import type { Location } from '../types/dashboard';

/**
 * Overview of all locations with key metrics
 * Shows deployment counts and performance at a glance
 */
export function LocationsOverview() {
  const locations = useAtomValue(currentStoreBrandLocationsAtom);
  const allDeployments = useAtomValue(locationDeploymentsAtom);
  const setSelectedLocation = useSetAtom(selectedLocationAtom);
  const navigate = useNavigate();

  const getLocationStats = (locationId: string) => {
    const deployments = allDeployments.filter(d => d.locationId === locationId && d.isActive);
    const totalViews = deployments.reduce((sum, d) => sum + (d.performance?.views ?? 0), 0);
    const totalScans = deployments.reduce((sum, d) => sum + (d.performance?.scans ?? 0), 0);
    const totalConversions = deployments.reduce((sum, d) => sum + (d.performance?.conversions ?? 0), 0);
    
    return {
      activeAds: deployments.length,
      totalViews,
      totalScans,
      totalConversions,
      conversionRate: totalScans > 0 ? (totalConversions / totalScans) * 100 : 0,
    };
  };

  if (locations.length === 0) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.26em] text-black/40">Locations Overview</p>
        <h3 className="mt-1 font-display text-lg font-semibold text-charcoal">
          All StoreBrand Locations
        </h3>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">
        {locations.map((location) => {
          const stats = getLocationStats(location.id);
          
          const handleLocationClick = (loc: Location) => {
            setSelectedLocation(loc);
            navigate('/admin/location');
          };
          
          return (
            <button
              key={location.id}
              onClick={() => handleLocationClick(location)}
              className="w-full rounded-2xl border border-black/10 bg-white/80 p-4 text-left transition-all hover:border-amber/30 hover:bg-amber/5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="h-4 w-4 text-amber flex-shrink-0" />
                    <h4 className="font-display text-base font-semibold text-charcoal truncate">
                      {location.name}
                    </h4>
                  </div>
                  <p className="text-xs text-black/60 truncate mb-2">
                    {location.displayId} • {location.address}
                  </p>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    <div className="rounded-lg bg-black/5 p-2">
                      <div className="flex items-center gap-1 mb-0.5">
                        <Target className="h-3 w-3 text-blue-600" />
                        <p className="text-xs text-black/40">Ads</p>
                      </div>
                      <p className="font-display text-sm font-semibold text-charcoal">
                        {stats.activeAds}
                      </p>
                    </div>
                    
                    <div className="rounded-lg bg-black/5 p-2">
                      <div className="flex items-center gap-1 mb-0.5">
                        <Eye className="h-3 w-3 text-purple-600" />
                        <p className="text-xs text-black/40">Views</p>
                      </div>
                      <p className="font-display text-sm font-semibold text-charcoal">
                        {stats.totalViews.toLocaleString()}
                      </p>
                    </div>
                    
                    <div className="rounded-lg bg-black/5 p-2">
                      <div className="flex items-center gap-1 mb-0.5">
                        <Target className="h-3 w-3 text-green-600" />
                        <p className="text-xs text-black/40">Conv.</p>
                      </div>
                      <p className="font-display text-sm font-semibold text-charcoal">
                        {stats.totalConversions}
                      </p>
                    </div>
                    
                    <div className="rounded-lg bg-black/5 p-2">
                      <div className="flex items-center gap-1 mb-0.5">
                        <TrendingUp className="h-3 w-3 text-amber-600" />
                        <p className="text-xs text-black/40">CR</p>
                      </div>
                      <p className="font-display text-sm font-semibold text-charcoal">
                        {stats.conversionRate.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
      
      <button
        onClick={() => navigate('/admin/locations')}
        className="mt-3 w-full rounded-2xl border border-amber/30 bg-amber/5 px-4 py-3 text-sm font-medium text-charcoal transition-all hover:bg-amber/10"
      >
        View on Map →
      </button>
    </div>
  );
}
