import { useAtom, useAtomValue } from 'jotai';
import { MapPin, Navigation, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { MapboxMap } from '../components/MapboxMap';
import { useInitializeMockData } from '../hooks/useInitializeMockData';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { currentRestaurantLocationsAtom } from '../store/selectors';
import { selectedLocationAtom, locationDeploymentsAtom } from '../store/atoms';
import type { Location } from '../types/dashboard';
import { useNavigate } from 'react-router-dom';

/**
 * Locations map view showing all restaurant locations
 * Interactive Mapbox map with hover states and location cards
 */
export function LocationsMap() {
  useInitializeMockData();
  useInitializeLocationData();

  const locations = useAtomValue(currentRestaurantLocationsAtom);
  const [selectedLocation, setSelectedLocation] = useAtom(selectedLocationAtom);
  const allDeployments = useAtomValue(locationDeploymentsAtom);
  const navigate = useNavigate();
  const [hoveredLocation, setHoveredLocation] = useState<Location | null>(null);

  const getLocationDeploymentCount = (locationId: string) => {
    return allDeployments.filter(d => d.locationId === locationId && d.isActive).length;
  };

  const getLocationPerformance = (locationId: string) => {
    const deployments = allDeployments.filter(d => d.locationId === locationId && d.isActive);
    const totalViews = deployments.reduce((sum, d) => sum + (d.performance?.views ?? 0), 0);
    const totalScans = deployments.reduce((sum, d) => sum + (d.performance?.scans ?? 0), 0);
    const totalConversions = deployments.reduce((sum, d) => sum + (d.performance?.conversions ?? 0), 0);
    
    return { totalViews, totalScans, totalConversions };
  };

  const handleLocationClick = (location: Location) => {
    setSelectedLocation(location);
    navigate('/admin/location');
  };

  // Extract city name from first location's address
  const getCityFromAddress = (address: string): string => {
    // Address format: "Street, City, State ZIP"
    const parts = address.split(',');
    if (parts.length >= 2) {
      return parts[1].trim();
    }
    return 'Area';
  };

  const cityName = locations.length > 0 ? getCityFromAddress(locations[0].address) : 'Area';

  if (locations.length === 0) {
    return (
      <DashboardLayout 
        title="Locations" 
        subtitle="Manage your restaurant locations"
      >
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <MapPin className="h-16 w-16 text-black/20 mx-auto mb-4" />
            <p className="text-black/60">No locations found</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Locations" 
      subtitle="View and manage all restaurant locations"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        {/* Interactive Map */}
        <div className="h-[500px] rounded-3xl overflow-hidden">
          <MapboxMap
            locations={locations}
            selectedLocation={selectedLocation}
            onLocationHover={setHoveredLocation}
            onLocationClick={(location) => {
              setSelectedLocation(location);
            }}
          />
        </div>

        {/* Map Header Info */}
        <div className="rounded-3xl border border-black/10 bg-gradient-to-br from-blue-50 to-purple-50 p-6 backdrop-blur">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Navigation className="h-5 w-5 text-amber" />
                <h2 className="font-display text-xl font-semibold text-charcoal">
                  {cityName} Area Locations
                </h2>
              </div>
              <p className="mt-1 text-sm text-black/60">
                {locations.length} active location{locations.length !== 1 ? 's' : ''} with real-time ad deployment
                {hoveredLocation && (
                  <span className="ml-2 text-amber font-medium">
                    → Hovering: {hoveredLocation.name}
                  </span>
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-black/10 bg-white/80 p-4">
              <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-2">Total Deployed</p>
              <p className="font-display text-2xl font-semibold text-charcoal">
                {allDeployments.filter(d => d.isActive).length}
              </p>
              <p className="text-xs text-black/60 mt-1">Active ads</p>
            </div>
          </div>
        </div>

        {/* Locations Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => {
            const deploymentCount = getLocationDeploymentCount(location.id);
            const performance = getLocationPerformance(location.id);
            const isSelected = selectedLocation?.id === location.id;
            const isHovered = hoveredLocation?.id === location.id;

            return (
              <button
                key={location.id}
                onClick={() => handleLocationClick(location)}
                onMouseEnter={() => setHoveredLocation(location)}
                onMouseLeave={() => setHoveredLocation(null)}
                className={`group relative overflow-hidden rounded-3xl border-2 bg-white p-6 text-left transition-all hover:shadow-xl ${
                  isSelected
                    ? 'border-amber shadow-lg scale-105'
                    : isHovered
                    ? 'border-amber/50 shadow-md scale-102'
                    : 'border-black/10 hover:border-amber/30'
                }`}
              >
                {/* Location Pin Icon */}
                <div className="absolute top-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber/20 to-amber/10">
                  <MapPin className="h-6 w-6 text-amber" />
                </div>

                {/* Location Info */}
                <div className="mb-4">
                  <h3 className="font-display text-xl font-semibold text-charcoal mb-1">
                    {location.name}
                  </h3>
                  <p className="text-sm text-black/60 line-clamp-2">
                    {location.address}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                      {location.displayId}
                    </span>
                    {location.isActive && (
                      <span className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </span>
                    )}
                  </div>
                </div>

                {/* Deployment Status */}
                <div className="mb-4 rounded-2xl bg-gradient-to-br from-amber/10 to-amber/5 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs uppercase tracking-[0.26em] text-black/40">
                      Deployed Ads
                    </p>
                    <span className="font-display text-2xl font-semibold text-charcoal">
                      {deploymentCount}
                    </span>
                  </div>
                  {deploymentCount > 0 && (
                    <p className="text-xs text-black/60">
                      {deploymentCount} variant{deploymentCount !== 1 ? 's' : ''} currently live
                    </p>
                  )}
                </div>

                {/* Performance Metrics */}
                {deploymentCount > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-black/60">Views</span>
                      <span className="font-medium text-charcoal">
                        {performance.totalViews.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-black/60">Scans</span>
                      <span className="font-medium text-charcoal">
                        {performance.totalScans.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-black/60">Conversions</span>
                      <span className="font-medium text-green-600">
                        {performance.totalConversions.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* Hover Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            );
          })}
        </div>

        {/* Selected Location Quick View */}
        {selectedLocation && (
          <div className="mt-8 rounded-3xl border border-amber/30 bg-gradient-to-br from-amber/10 to-amber/5 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-black/40 mb-1">
                  Selected Location
                </p>
                <h3 className="font-display text-xl font-semibold text-charcoal">
                  {selectedLocation.name}
                </h3>
                <p className="mt-1 text-sm text-black/60">
                  {selectedLocation.address}
                </p>
              </div>
              <button
                onClick={() => navigate('/admin/location')}
                className="rounded-full bg-amber px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
              >
                View Dashboard →
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
