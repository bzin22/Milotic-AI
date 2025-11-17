import { useEffect } from 'react';
import { useAtom, useAtomValue } from 'jotai';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { styleReferencesAtom, currentStoreBrandAtom } from '../store/atoms';
import type { StyleReference } from '../types/dashboard';
import {
  createStyleReference as createStyleReferenceService,
  uploadStyleReferenceToStorage,
  fetchStyleReferences,
  updateStyleReference as updateStyleReferenceService,
  deleteStyleReference as deleteStyleReferenceService,
} from '../services/supabase/styleReferenceService';

const styleReferenceQueryKeys = {
  all: (storeBrandId: string | null) => ['styleReferences', storeBrandId] as const,
};

export function useSupabaseStyleReferences() {
  const [styleReferences, setStyleReferences] = useAtom(styleReferencesAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const storeBrandId = currentStoreBrand?.id ?? null;
  const queryClient = useQueryClient();

  const styleReferencesQuery = useQuery({
    queryKey: styleReferenceQueryKeys.all(storeBrandId),
    queryFn: () => fetchStyleReferences(storeBrandId!),
    enabled: Boolean(storeBrandId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (styleReferencesQuery.data) {
      setStyleReferences(styleReferencesQuery.data);
    } else if (!storeBrandId && !styleReferencesQuery.isLoading) {
      setStyleReferences([]);
    }
  }, [styleReferencesQuery.data, styleReferencesQuery.isLoading, setStyleReferences, storeBrandId]);

  const invalidateStyleReferences = () => {
    if (storeBrandId) {
      queryClient.invalidateQueries({ queryKey: styleReferenceQueryKeys.all(storeBrandId) });
    }
  };

  const addStyleReference = async (
    file: File,
    name: string,
    description?: string,
    tags: string[] = [],
  ): Promise<StyleReference> => {
    if (!currentStoreBrand) {
      throw new Error('No storeBrand selected');
    }

    try {
      const imageUrl = await uploadStyleReferenceToStorage(
        file,
        currentStoreBrand.brandName.toLowerCase().replace(/\s+/g, '-'),
      );

      const styleReference = await createStyleReferenceService({
        storeBrandId: currentStoreBrand.id,
        name,
        description,
        imageUrl,
        tags,
      });

      queryClient.setQueryData<StyleReference[]>(styleReferenceQueryKeys.all(storeBrandId), (old = []) => [
        styleReference,
        ...old,
      ]);
      toast.success(`Style reference "${name}" added`);
      invalidateStyleReferences();
      return styleReference;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add style reference';
      toast.error(message);
      throw error;
    }
  };

  const updateStyleReference = async (
    id: string,
    updates: Partial<Omit<StyleReference, 'id' | 'createdAt' | 'storeBrandId'>>,
  ): Promise<void> => {
    try {
      const updated = await updateStyleReferenceService(id, updates);
      queryClient.setQueryData<StyleReference[]>(styleReferenceQueryKeys.all(storeBrandId), (old = []) =>
        old.map((ref) => (ref.id === updated.id ? updated : ref)),
      );
      toast.success('Style reference updated');
      invalidateStyleReferences();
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
      queryClient.setQueryData<StyleReference[]>(styleReferenceQueryKeys.all(storeBrandId), (old = []) =>
        old.filter((ref) => ref.id !== id),
      );
      toast.success(`Style reference "${styleRef?.name || 'Style'}" deleted`);
      invalidateStyleReferences();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete style reference';
      toast.error(message);
      throw error;
    }
  };

  const loadStyleReferences = async (storeBrandId: string): Promise<void> => {
    try {
      await queryClient.invalidateQueries({ queryKey: styleReferenceQueryKeys.all(storeBrandId) });
    } catch (error) {
      console.error('Error loading style references:', error);
    }
  };

  return {
    styleReferences,
    styleReferencesQuery,
    addStyleReference,
    updateStyleReference,
    deleteStyleReference,
    loadStyleReferences,
  };
}
