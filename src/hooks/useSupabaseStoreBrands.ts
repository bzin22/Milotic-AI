import { useEffect } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { allStoreBrandsAtom, currentStoreBrandAtom } from '../store/atoms';
import type { StoreBrand } from '../types/dashboard';
import {
  createStoreBrand as createStoreBrandService,
  updateStoreBrand as updateStoreBrandService,
  deleteStoreBrand as deleteStoreBrandService,
  fetchStoreBrands,
} from '../services/supabase/storeBrandService';

const storeBrandQueryKeys = {
  all: ['storeBrands'] as const,
};

export function useSupabaseStoreBrands() {
  const [storeBrands, setStoreBrands] = useAtom(allStoreBrandsAtom);
  const setCurrentStoreBrand = useSetAtom(currentStoreBrandAtom);
  const queryClient = useQueryClient();

  const storeBrandsQuery = useQuery({
    queryKey: storeBrandQueryKeys.all,
    queryFn: fetchStoreBrands,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (storeBrandsQuery.data) {
      setStoreBrands(storeBrandsQuery.data);
    }
  }, [storeBrandsQuery.data, setStoreBrands]);

  const invalidateStoreBrands = () => {
    queryClient.invalidateQueries({ queryKey: storeBrandQueryKeys.all });
  };

  const createStoreBrandMutation = useMutation({
    mutationFn: (storeBrand: Omit<StoreBrand, 'id' | 'createdAt'>) =>
      createStoreBrandService(storeBrand),
    onSuccess: (newStoreBrand, variables) => {
      queryClient.setQueryData<StoreBrand[]>(storeBrandQueryKeys.all, (old = []) => [
        newStoreBrand,
        ...old,
      ]);
      toast.success(`${variables.brandName} added`);
      invalidateStoreBrands();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to add storeBrand';
      toast.error(message);
    },
  });

  const updateStoreBrandMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<StoreBrand> }) =>
      updateStoreBrandService(id, updates),
    onSuccess: (updated) => {
      queryClient.setQueryData<StoreBrand[]>(storeBrandQueryKeys.all, (old = []) =>
        old.map((storeBrand) => (storeBrand.id === updated.id ? updated : storeBrand)),
      );
      toast.success('StoreBrand updated');
      invalidateStoreBrands();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update storeBrand';
      toast.error(message);
    },
  });

  const deleteStoreBrandMutation = useMutation({
    mutationFn: (id: string) => deleteStoreBrandService(id),
    onSuccess: (_data, id) => {
      const deleted = storeBrands.find((storeBrand) => storeBrand.id === id);
      queryClient.setQueryData<StoreBrand[]>(storeBrandQueryKeys.all, (old = []) =>
        old.filter((storeBrand) => storeBrand.id !== id),
      );
      toast.success(`${deleted?.brandName || 'StoreBrand'} deleted`);
      invalidateStoreBrands();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete storeBrand';
      toast.error(message);
    },
  });

  const addStoreBrand = (storeBrand: Omit<StoreBrand, 'id' | 'createdAt'>) =>
    createStoreBrandMutation.mutateAsync(storeBrand);
  const updateStoreBrand = (id: string, updates: Partial<StoreBrand>) =>
    updateStoreBrandMutation.mutateAsync({ id, updates });
  const deleteStoreBrand = (id: string) => deleteStoreBrandMutation.mutateAsync(id);

  const switchStoreBrand = (storeBrand: StoreBrand): void => {
    setCurrentStoreBrand(storeBrand);
    toast.success(`Switched to ${storeBrand.brandName}`);
  };

  const getStoreBrandById = (id: string): StoreBrand | undefined => {
    return storeBrands.find((r) => r.id === id);
  };

  return {
    storeBrands,
    storeBrandsQuery,
    addStoreBrand,
    updateStoreBrand,
    deleteStoreBrand,
    switchStoreBrand,
    getStoreBrandById,
  };
}
