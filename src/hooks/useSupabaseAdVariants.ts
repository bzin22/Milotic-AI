import { useEffect } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adVariantsAtom, currentLiveAdAtom, currentStoreBrandAtom } from '../store/atoms';
import type { AdVariant, AdVariantStatus } from '../types/dashboard';
import {
  createAdVariant as createAdVariantService,
  updateAdVariant as updateAdVariantService,
  deleteAdVariant as deleteAdVariantService,
  updateAdVariantStatus as updateAdVariantStatusService,
  fetchAdVariantsByStoreBrand,
} from '../services/supabase/adVariantService';

const adVariantQueryKeys = {
  all: (storeBrandId: string | null) => ['adVariants', storeBrandId] as const,
};

export function useSupabaseAdVariants() {
  const [variants, setVariants] = useAtom(adVariantsAtom);
  const currentLiveVariant = useAtomValue(currentLiveAdAtom);
  const setCurrentLiveAd = useSetAtom(currentLiveAdAtom);
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom);
  const storeBrandId = currentStoreBrand?.id ?? null;
  const queryClient = useQueryClient();

  const adVariantsQuery = useQuery({
    queryKey: adVariantQueryKeys.all(storeBrandId),
    queryFn: () => fetchAdVariantsByStoreBrand(storeBrandId!),
    enabled: Boolean(storeBrandId),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (adVariantsQuery.data) {
      setVariants(adVariantsQuery.data);
    } else if (!storeBrandId && !adVariantsQuery.isLoading) {
      setVariants([]);
    }
  }, [adVariantsQuery.data, adVariantsQuery.isLoading, setVariants, storeBrandId]);

  const invalidateVariants = () => {
    if (storeBrandId) {
      queryClient.invalidateQueries({ queryKey: adVariantQueryKeys.all(storeBrandId) });
    }
  };

  const createVariantMutation = useMutation({
    mutationFn: (variant: Omit<AdVariant, 'id' | 'createdAt'>) => createAdVariantService(variant),
    onSuccess: (newVariant) => {
      queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), (old = []) => [
        newVariant,
        ...old,
      ]);
      toast.success('Ad variant created');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to create ad variant';
      toast.error(message);
    },
  });

  const updateVariantMutation = useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<AdVariant>;
      silent?: boolean;
    }) => updateAdVariantService(id, updates),
    onSuccess: (updated, variables) => {
      queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), (old = []) =>
        old.map((variant) => (variant.id === updated.id ? updated : variant)),
      );
      if (!variables?.silent) {
        toast.success('Ad variant updated');
      }
    },
    onError: (error: unknown, variables) => {
      const message = error instanceof Error ? error.message : 'Failed to update ad variant';
      if (!variables?.silent) {
        toast.error(message);
      }
    },
  });

  const deleteVariantMutation = useMutation({
    mutationFn: (id: string) => deleteAdVariantService(id),
    onSuccess: (_data, id) => {
      const variant = variants.find((v) => v.id === id);
      queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), (old = []) =>
        old.filter((v) => v.id !== id),
      );
      toast.success(`${variant?.headline || 'Ad variant'} deleted`);
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete ad variant';
      toast.error(message);
    },
  });

  const updateVariantStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: AdVariantStatus;
      successMessage?: string;
    }) => updateAdVariantStatusService(id, status),
    onSuccess: (updated, variables) => {
      queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), (old = []) =>
        old.map((variant) => (variant.id === updated.id ? updated : variant)),
      );

      if (variables.status === 'live') {
        setCurrentLiveAd(updated);
      } else if (currentLiveVariant?.id === updated.id) {
        setCurrentLiveAd(null);
      }

      if (variables.successMessage) {
        toast.success(variables.successMessage);
      }
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update ad variant status';
      toast.error(message);
    },
  });

  const addVariant = (variant: Omit<AdVariant, 'id' | 'createdAt'>) =>
    createVariantMutation.mutateAsync(variant);
  const updateVariant = (id: string, updates: Partial<AdVariant>, silent = false) =>
    updateVariantMutation.mutateAsync({ id, updates, silent });
  const deleteVariant = (id: string) => deleteVariantMutation.mutateAsync(id);

  const publishVariant = (id: string) =>
    updateVariantStatusMutation.mutateAsync({
      id,
      status: 'published',
      successMessage: 'Ad variant published',
    });

  const rejectVariant = (id: string) =>
    updateVariantStatusMutation.mutateAsync({
      id,
      status: 'draft',
      successMessage: 'Ad variant moved to draft',
    });

  const setVariantLive = (id: string) =>
    updateVariantStatusMutation.mutateAsync({
      id,
      status: 'live',
      successMessage: 'Ad variant is now live',
    });

  const updateVariantStatus = (id: string, status: AdVariantStatus) =>
    updateVariantStatusMutation.mutateAsync({ id, status });

  const updateVariantPriority = (id: string, priority: number) =>
    updateVariant(id, { priority });

  const reorderVariants = async (startIndex: number, endIndex: number): Promise<void> => {
    const previousVariants = variants;
    const reordered = Array.from(variants);
    const [removed] = reordered.splice(startIndex, 1);
    reordered.splice(endIndex, 0, removed);

    const prioritized = reordered.map((variant, index) => ({
      ...variant,
      priority: reordered.length - index,
    }));

    queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), prioritized);
    setVariants(prioritized);

    try {
      const results = await Promise.allSettled(
        prioritized.map((variant) =>
          updateVariant(variant.id, { priority: variant.priority }, true),
        ),
      );

      const failures = results.filter((result) => result.status === 'rejected');
      if (failures.length > 0) {
        queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), previousVariants);
        setVariants(previousVariants);
        toast.error(`Failed to update ${failures.length} variant(s). Order has been reverted.`);
        invalidateVariants();
        throw new Error('Some variant updates failed');
      }

      toast.success('Variant order updated');
    } catch (error) {
      if (error instanceof Error && error.message !== 'Some variant updates failed') {
        queryClient.setQueryData<AdVariant[]>(adVariantQueryKeys.all(storeBrandId), previousVariants);
        setVariants(previousVariants);
        const message = error.message || 'Failed to reorder variants';
        toast.error(message);
        invalidateVariants();
      }
      throw error;
    }
  };

  const getVariantById = (id: string): AdVariant | undefined => {
    return variants.find((v) => v.id === id);
  };

  const getVariantsByProduct = (productId: string): AdVariant[] => {
    return variants.filter((v) => v.productId === productId);
  };

  const getVariantsByStatus = (status: AdVariantStatus): AdVariant[] => {
    return variants.filter((v) => v.status === status);
  };

  return {
    variants,
    adVariantsQuery,
    addVariant,
    updateVariant,
    deleteVariant,
    publishVariant,
    rejectVariant,
    setVariantLive,
    updateVariantStatus,
    updateVariantPriority,
    reorderVariants,
    getVariantById,
    getVariantsByProduct,
    getVariantsByStatus,
  };
}
