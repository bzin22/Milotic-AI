import { useAtom, useSetAtom } from 'jotai';
import { allLocationsAtom, selectedLocationAtom } from '../store/atoms';
import type { Location } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createLocation as createLocationService,
  updateLocation as updateLocationService,
  deleteLocation as deleteLocationService,
} from '../services/supabase/locationService';

export function useSupabaseLocations() {
  const [locations, setLocations] = useAtom(allLocationsAtom);
  const setSelectedLocation = useSetAtom(selectedLocationAtom);

  const addLocation = async (location: Omit<Location, 'id' | 'createdAt'>): Promise<Location> => {
    try {
      const newLocation = await createLocationService(location);
      setLocations((prev) => [newLocation, ...prev]);
      toast.success(`${location.name} added`);
      return newLocation;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add location';
      toast.error(message);
      throw error;
    }
  };

  const updateLocation = async (id: string, updates: Partial<Location>): Promise<void> => {
    try {
      const updated = await updateLocationService(id, updates);
      setLocations((prev) => prev.map((l) => (l.id === id ? updated : l)));
      toast.success('Location updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update location';
      toast.error(message);
      throw error;
    }
  };

  const deleteLocation = async (id: string): Promise<void> => {
    const location = locations.find((l) => l.id === id);
    try {
      await deleteLocationService(id);
      setLocations((prev) => prev.filter((l) => l.id !== id));
      toast.success(`${location?.name || 'Location'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete location';
      toast.error(message);
      throw error;
    }
  };

  const selectLocation = (location: Location | null): void => {
    setSelectedLocation(location);
    if (location) {
      toast.success(`Selected ${location.name}`);
    }
  };

  const getLocationById = (id: string): Location | undefined => {
    return locations.find((l) => l.id === id);
  };

  const getActiveLocations = (): Location[] => {
    return locations.filter((l) => l.isActive);
  };

  return {
    locations,
    addLocation,
    updateLocation,
    deleteLocation,
    selectLocation,
    getLocationById,
    getActiveLocations,
  };
}

