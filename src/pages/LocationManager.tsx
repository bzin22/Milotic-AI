import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Plus, MapPin, Edit2, Trash2, ExternalLink } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LocationEditModal } from '../components/LocationEditModal';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseLocations } from '../hooks/useSupabaseLocations';
import { useSupabaseDeployments } from '../hooks/useSupabaseDeployments';
import { currentRestaurantIdAtom } from '../store/selectors';
import type { Location } from '../types/dashboard';

export function LocationManager() {
  useInitializeLocationData();
  
  const { locations, addLocation, updateLocation, deleteLocation, selectLocation } = useSupabaseLocations();
  const { getDeploymentsByLocation } = useSupabaseDeployments();
  const restaurantId = useAtomValue(currentRestaurantIdAtom);
  
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  const handleAdd = () => {
    setEditingLocation(null);
    setIsAddingNew(true);
  };

  const handleEdit = (location: Location) => {
    setEditingLocation(location);
    setIsAddingNew(false);
  };

  const handleDelete = async (location: Location) => {
    if (!confirm(`Delete ${location.name}? This action cannot be undone.`)) {
      return;
    }

    await deleteLocation(location.id);
  };

  const handleSave = async (data: Omit<Location, 'id' | 'createdAt'>) => {
    if (isAddingNew) {
      const newLocation = await addLocation(data);
      selectLocation(newLocation);
    } else if (editingLocation) {
      await updateLocation(editingLocation.id, data);
    }
    setEditingLocation(null);
    setIsAddingNew(false);
  };

  const handleClose = () => {
    setEditingLocation(null);
    setIsAddingNew(false);
  };

  const getDeploymentCount = (locationId: string): number => {
    return getDeploymentsByLocation(locationId).length;
  };

  return (
    <DashboardLayout 
      title="Locations" 
      subtitle="Manage your physical locations"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-black/60">
            {locations.length} location{locations.length !== 1 ? 's' : ''}
          </p>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
          >
            <Plus className="h-4 w-4" />
            Add Location
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => {
            const deploymentCount = getDeploymentCount(location.id);
            
            return (
              <div
                key={location.id}
                className="group relative overflow-hidden rounded-2xl border-2 border-black/10 bg-white shadow-sm transition-all hover:shadow-lg hover:border-amber/50"
              >
                {/* Map Preview */}
                <div className="relative h-32 bg-gradient-to-br from-blue-100 to-blue-50">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <MapPin className="h-12 w-12 text-blue-400" />
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${location.coordinates.lat},${location.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md transition-all hover:scale-110"
                    title="Open in Google Maps"
                  >
                    <ExternalLink className="h-4 w-4 text-charcoal" />
                  </a>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="mb-4">
                    <h3 className="font-display text-lg font-semibold text-charcoal">
                      {location.name}
                    </h3>
                    <p className="mt-1 text-sm text-black/60 line-clamp-2">
                      {location.address}
                    </p>
                  </div>

                  {/* Details */}
                  <div className="mb-4 space-y-2 rounded-lg bg-black/5 p-3 text-xs">
                    {location.displayId && (
                      <div className="flex items-center justify-between">
                        <span className="text-black/60">Display ID</span>
                        <span className="font-mono text-black/80">{location.displayId}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-black/60">Coordinates</span>
                      <span className="font-mono text-black/80">
                        {location.coordinates.lat.toFixed(4)}, {location.coordinates.lng.toFixed(4)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-black/60">Deployments</span>
                      <span className="font-semibold text-black/80">{deploymentCount}</span>
                    </div>
                  </div>

                  {/* Status */}
                  <div className="mb-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        location.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {location.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(location)}
                      className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-black/5 px-4 py-2 text-sm font-medium text-charcoal transition-all hover:bg-black/10"
                    >
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(location)}
                      className="flex items-center justify-center rounded-lg bg-red-50 p-2 text-red-600 transition-all hover:bg-red-100"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {locations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <MapPin className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              No locations yet
            </h3>
            <p className="mt-2 text-sm text-black/60">
              Get started by adding your first location
            </p>
          </div>
        )}
      </div>

      {(editingLocation || isAddingNew) && restaurantId && (
        <LocationEditModal
          location={editingLocation}
          restaurantId={restaurantId}
          onSave={handleSave}
          onClose={handleClose}
          isNew={isAddingNew}
        />
      )}
    </DashboardLayout>
  );
}

