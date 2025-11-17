import { useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { allLocationsAtom, selectedLocationAtom, currentStoreBrandAtom } from '../store/atoms';
import type { Location } from '../types/dashboard';
import {
  createLocation as createLocationService,
  updateLocation as updateLocationService,
  deleteLocation as deleteLocationService,
  fetchLocationsByStoreBrand,
} from '../services/supabase/locationService';

const locationQueryKeys = {
  all: (storeBrandId: string | null) => ['locations', storeBrandId] as const,
};

export function useSupabaseLocations() {
  const [locations, setLocations] = useAtom(allLocationsAtom);
  const setSelectedLocation = useSetAtom(selectedLocationAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const storeBrandId = currentStoreBrand?.id ?? null;
  const queryClient = useQueryClient();

  const locationsQuery = useQuery({
    queryKey: locationQueryKeys.all(storeBrandId),
    queryFn: () => fetchLocationsByStoreBrand(storeBrandId!),
    enabled: Boolean(storeBrandId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (locationsQuery.data) {
      setLocations(locationsQuery.data);
      setSelectedLocation((prev) => prev ?? locationsQuery.data[0] ?? null);
    } else if (!storeBrandId && !locationsQuery.isLoading) {
      setLocations([]);
      setSelectedLocation(null);
    }
  }, [locationsQuery.data, locationsQuery.isLoading, setLocations, setSelectedLocation, storeBrandId]);

  const invalidateLocations = () => {
    if (storeBrandId) {
      queryClient.invalidateQueries({ queryKey: locationQueryKeys.all(storeBrandId) });
    }
  };

  const createLocationMutation = useMutation({
    mutationFn: (location: Omit<Location, 'id' | 'createdAt'>) => createLocationService(location),
    onSuccess: (newLocation, variables) => {
      queryClient.setQueryData<Location[]>(locationQueryKeys.all(storeBrandId), (old = []) => [
        newLocation,
        ...old,
      ]);
      toast.success(`${variables.name} added`);
      invalidateLocations();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to add location';
      toast.error(message);
    },
  });

  const updateLocationMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Location> }) =>
      updateLocationService(id, updates),
    onSuccess: (updated) => {
      queryClient.setQueryData<Location[]>(locationQueryKeys.all(storeBrandId), (old = []) =>
        old.map((location) => (location.id === updated.id ? updated : location)),
      );
      toast.success('Location updated');
      invalidateLocations();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update location';
      toast.error(message);
    },
  });

  const deleteLocationMutation = useMutation({
    mutationFn: (id: string) => deleteLocationService(id),
    onSuccess: (_data, id) => {
      const deleted = locations.find((location) => location.id === id);
      queryClient.setQueryData<Location[]>(locationQueryKeys.all(storeBrandId), (old = []) =>
        old.filter((location) => location.id !== id),
      );
      toast.success(`${deleted?.name || 'Location'} deleted`);
      invalidateLocations();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete location';
      toast.error(message);
    },
  });

  const addLocation = (location: Omit<Location, 'id' | 'createdAt'>) =>
    createLocationMutation.mutateAsync(location);
  const updateLocation = (id: string, updates: Partial<Location>) =>
    updateLocationMutation.mutateAsync({ id, updates });
  const deleteLocation = (id: string) => deleteLocationMutation.mutateAsync(id);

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
    locationsQuery,
    addLocation,
    updateLocation,
    deleteLocation,
    selectLocation,
    getLocationById,
    getActiveLocations,
  };
}
