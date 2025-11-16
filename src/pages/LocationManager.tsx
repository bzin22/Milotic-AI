import { useState } from 'react';
import { useAtomValue } from 'jotai';
import { Plus, MapPin, Edit2, Trash2, ExternalLink, Search } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { LocationEditModal } from '../components/LocationEditModal';
import { useInitializeLocationData } from '../hooks/useInitializeLocationData';
import { useSupabaseLocations } from '../hooks/useSupabaseLocations';
import { useSupabaseDeployments } from '../hooks/useSupabaseDeployments';
import { currentStoreBrandIdAtom } from '../store/selectors';
import type { Location } from '../types/dashboard';

export function LocationManager() {
  useInitializeLocationData();
  
  const { locations, addLocation, updateLocation, deleteLocation, selectLocation } = useSupabaseLocations();
  const { getDeploymentsByLocation } = useSupabaseDeployments();
  const storeBrandId = useAtomValue(currentStoreBrandIdAtom);
  
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [search, setSearch] = useState('');
  const [deploymentFilter, setDeploymentFilter] = useState<'all' | 'none' | '1-5' | '5+'>('all');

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

  const filteredLocations = locations.filter((location) => {
    const matchesSearch = search === '' || 
      location.name.toLowerCase().includes(search.toLowerCase()) ||
      location.address.toLowerCase().includes(search.toLowerCase());
    
    const deploymentCount = getDeploymentCount(location.id);
    const matchesDeployments = deploymentFilter === 'all' ||
      (deploymentFilter === 'none' && deploymentCount === 0) ||
      (deploymentFilter === '1-5' && deploymentCount >= 1 && deploymentCount <= 5) ||
      (deploymentFilter === '5+' && deploymentCount > 5);
    
    return matchesSearch && matchesDeployments;
  });

  return (
    <DashboardLayout 
      title="Locations" 
      subtitle="Manage your physical locations"
      showAutoMode={false}
    >
      <div className="p-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search locations..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              {(['all', 'none', '1-5', '5+'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDeploymentFilter(filter)}
                  className={`rounded-full px-3 py-2 text-xs font-medium transition-all whitespace-nowrap ${
                    deploymentFilter === filter
                      ? 'bg-charcoal text-white'
                      : 'text-black/60 hover:text-charcoal'
                  }`}
                >
                  {filter === 'all' ? 'All' : filter === 'none' ? 'No Ads' : `${filter} Ads`}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
          >
            <Plus className="h-4 w-4" />
            Add Location
          </button>
        </div>

        <p className="text-sm text-black/60">
          Showing {filteredLocations.length} of {locations.length} location{locations.length !== 1 ? 's' : ''}
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredLocations.map((location) => {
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

        {filteredLocations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <MapPin className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              {locations.length === 0 ? 'No locations yet' : 'No locations found'}
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {locations.length === 0 ? 'Get started by adding your first location' : 'Try adjusting your filters'}
            </p>
          </div>
        )}
      </div>

      {(editingLocation || isAddingNew) && storeBrandId && (
        <LocationEditModal
          location={editingLocation}
          storeBrandId={storeBrandId}
          onSave={handleSave}
          onClose={handleClose}
          isNew={isAddingNew}
        />
      )}
    </DashboardLayout>
  );
}

