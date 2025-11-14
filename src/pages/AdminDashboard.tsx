import { DashboardLayout } from '../components/DashboardLayout'
import { MapboxMap } from '../components/MapboxMap'
import { AdTimeline } from '../components/AdTimeline'
import { LocationsOverview } from '../components/LocationsOverview'
import { useInitializeLocationData } from '../hooks/useInitializeLocationData'
import { useContextSimulation } from '../hooks/useContextSimulation'
import { useAtomValue, useSetAtom } from 'jotai'
import { currentRestaurantAtom, selectedLocationAtom } from '../store/atoms'
import { isLoadingDataAtom, dataErrorAtom } from '../store/loadingAtoms'
import { currentRestaurantLocationsAtom } from '../store/selectors'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Location } from '../types/dashboard'

export function AdminDashboard() {
  useInitializeLocationData()
  useContextSimulation(true, 60000) // Update context every 60 seconds
  
  const restaurant = useAtomValue(currentRestaurantAtom)
  const locations = useAtomValue(currentRestaurantLocationsAtom)
  const selectedLocation = useAtomValue(selectedLocationAtom)
  const setSelectedLocation = useSetAtom(selectedLocationAtom)
  const [hoveredLocation, setHoveredLocation] = useState<Location | null>(null)
  const navigate = useNavigate()
  const isLoading = useAtomValue(isLoadingDataAtom)
  const dataError = useAtomValue(dataErrorAtom)
  
  if (isLoading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (dataError) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Data</h2>
            <p className="text-gray-600 mb-4">{dataError}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </DashboardLayout>
    )
  }
  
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
