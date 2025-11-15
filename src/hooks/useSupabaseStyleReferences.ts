import { useAtom, useAtomValue } from 'jotai';
import { styleReferencesAtom, currentRestaurantAtom } from '../store/atoms';
import type { StyleReference } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createStyleReference as createStyleReferenceService,
  uploadStyleReferenceToStorage,
  fetchStyleReferences,
  updateStyleReference as updateStyleReferenceService,
  deleteStyleReference as deleteStyleReferenceService,
} from '../services/supabase/styleReferenceService';

export function useSupabaseStyleReferences() {
  const [styleReferences, setStyleReferences] = useAtom(styleReferencesAtom);
  const currentRestaurant = useAtomValue(currentRestaurantAtom);

  const addStyleReference = async (
    file: File,
    name: string,
    description?: string,
    tags: string[] = []
  ): Promise<StyleReference> => {
    if (!currentRestaurant) {
      throw new Error('No restaurant selected');
    }

    try {
      // Upload image to storage
      const imageUrl = await uploadStyleReferenceToStorage(file, currentRestaurant.brandName.toLowerCase().replace(/\s+/g, '-'));

      // Create database record
      const styleReference = await createStyleReferenceService({
        restaurantId: currentRestaurant.id,
        name,
        description,
        imageUrl,
        tags,
      });

      setStyleReferences((prev) => [styleReference, ...prev]);
      toast.success(`Style reference "${name}" added`);
      return styleReference;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add style reference';
      toast.error(message);
      throw error;
    }
  };

  const updateStyleReference = async (
    id: string,
    updates: Partial<Omit<StyleReference, 'id' | 'createdAt' | 'restaurantId'>>
  ): Promise<void> => {
    try {
      const updated = await updateStyleReferenceService(id, updates);
      setStyleReferences((prev) => prev.map((ref) => (ref.id === id ? updated : ref)));
      toast.success('Style reference updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update style reference';
      toast.error(message);
      throw error;
    }
  };

  const deleteStyleReference = async (id: string): Promise<void> => {
    const styleRef = styleReferences.find((ref) => ref.id === id);
    try {
      await deleteStyleReferenceService(id);
      setStyleReferences((prev) => prev.filter((ref) => ref.id !== id));
      toast.success(`Style reference "${styleRef?.name || 'Style'}" deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete style reference';
      toast.error(message);
      throw error;
    }
  };

  const loadStyleReferences = async (restaurantId: string): Promise<void> => {
    try {
      const refs = await fetchStyleReferences(restaurantId);
      setStyleReferences(refs);
    } catch (error) {
      console.error('Error loading style references:', error);
      // Don't show toast for loading errors
    }
  };

  return {
    styleReferences,
    addStyleReference,
    updateStyleReference,
    deleteStyleReference,
    loadStyleReferences,
  };
}

