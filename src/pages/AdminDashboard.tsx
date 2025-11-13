import { DashboardLayout } from '../components/DashboardLayout'
import { MapboxMap } from '../components/MapboxMap'
import { AdTimeline } from '../components/AdTimeline'
import { LocationsOverview } from '../components/LocationsOverview'
import { useInitializeMockData } from '../hooks/useInitializeMockData'
import { useInitializeLocationData } from '../hooks/useInitializeLocationData'
import { useContextSimulation } from '../hooks/useContextSimulation'
import { useAtomValue, useSetAtom } from 'jotai'
import { currentRestaurantAtom, selectedLocationAtom } from '../store/atoms'
import { currentRestaurantLocationsAtom } from '../store/selectors'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Location } from '../types/dashboard'

export function AdminDashboard() {
  useInitializeMockData()
  useInitializeLocationData()
  useContextSimulation(true, 60000) // Update context every 60 seconds
  
  const restaurant = useAtomValue(currentRestaurantAtom)
  const locations = useAtomValue(currentRestaurantLocationsAtom)
  const selectedLocation = useAtomValue(selectedLocationAtom)
  const setSelectedLocation = useSetAtom(selectedLocationAtom)
  const [hoveredLocation, setHoveredLocation] = useState<Location | null>(null)
  const navigate = useNavigate()
  
  const handleLocationClick = (location: Location) => {
    setSelectedLocation(location)
    navigate('/admin/location')
  }

  return (
    <DashboardLayout 
      title="Dashboard" 
      subtitle={`Overview of ${restaurant?.brandName || 'your'} Reframe across all locations`}
    >
      <div className="p-8 space-y-8">
        <AdTimeline />
        
        <div className="grid gap-8 lg:grid-cols-[1fr,1.2fr]">
          {/* Show overview of all locations */}
          <LocationsOverview />

          {/* Interactive Map of All Locations */}
          <div className="rounded-3xl border border-black/10 bg-white/90 p-6 backdrop-blur">
            <div className="mb-4">
              <p className="text-xs uppercase tracking-[0.26em] text-black/40">Location Map</p>
              <h3 className="mt-1 font-display text-lg font-semibold text-charcoal">
                All Locations
                {hoveredLocation && (
                  <span className="ml-2 text-base font-normal text-amber">
                    → {hoveredLocation.name}
                  </span>
                )}
              </h3>
            </div>
            <div className="h-[500px]">
              <MapboxMap
                locations={locations}
                selectedLocation={selectedLocation}
                onLocationHover={setHoveredLocation}
                onLocationClick={handleLocationClick}
              />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
