import { useAtom, useSetAtom } from 'jotai';
import { allStoreBrandsAtom, currentStoreBrandAtom } from '../store/atoms';
import type { StoreBrand } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createStoreBrand as createStoreBrandService,
  updateStoreBrand as updateStoreBrandService,
  deleteStoreBrand as deleteStoreBrandService,
} from '../services/supabase/storeBrandService';

export function useSupabaseStoreBrands() {
  const [storeBrands, setStoreBrands] = useAtom(allStoreBrandsAtom);
  const setCurrentStoreBrand = useSetAtom(currentStoreBrandAtom);

  const addStoreBrand = async (storeBrand: Omit<StoreBrand, 'id' | 'createdAt'>): Promise<StoreBrand> => {
    try {
      const newStoreBrand = await createStoreBrandService(storeBrand);
      setStoreBrands((prev) => [newStoreBrand, ...prev]);
      toast.success(`${storeBrand.brandName} added`);
      return newStoreBrand;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add storeBrand';
      toast.error(message);
      throw error;
    }
  };

  const updateStoreBrand = async (id: string, updates: Partial<StoreBrand>): Promise<void> => {
    try {
      const updated = await updateStoreBrandService(id, updates);
      setStoreBrands((prev) => prev.map((r) => (r.id === id ? updated : r)));
      toast.success('StoreBrand updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update storeBrand';
      toast.error(message);
      throw error;
    }
  };

  const deleteStoreBrand = async (id: string): Promise<void> => {
    const storeBrand = storeBrands.find((r) => r.id === id);
    try {
      await deleteStoreBrandService(id);
      setStoreBrands((prev) => prev.filter((r) => r.id !== id));
      toast.success(`${storeBrand?.brandName || 'StoreBrand'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete storeBrand';
      toast.error(message);
      throw error;
    }
  };

  const switchStoreBrand = (storeBrand: StoreBrand): void => {
    setCurrentStoreBrand(storeBrand);
    toast.success(`Switched to ${storeBrand.brandName}`);
  };

  const getStoreBrandById = (id: string): StoreBrand | undefined => {
    return storeBrands.find((r) => r.id === id);
  };

  return {
    storeBrands,
    addStoreBrand,
    updateStoreBrand,
    deleteStoreBrand,
    switchStoreBrand,
    getStoreBrandById,
  };
}

