import { useAtom, useSetAtom } from 'jotai';
import { adVariantsAtom, currentLiveAdAtom } from '../store/atoms';
import type { AdVariant, AdVariantStatus } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createAdVariant as createAdVariantService,
  updateAdVariant as updateAdVariantService,
  deleteAdVariant as deleteAdVariantService,
  updateAdVariantStatus as updateAdVariantStatusService,
} from '../services/supabase/adVariantService';

export function useSupabaseAdVariants() {
  const [variants, setVariants] = useAtom(adVariantsAtom);
  const setCurrentLiveAd = useSetAtom(currentLiveAdAtom);

  const addVariant = async (variant: Omit<AdVariant, 'id' | 'createdAt'>): Promise<void> => {
    try {
      const newVariant = await createAdVariantService(variant);
      setVariants((prev) => [newVariant, ...prev]);
      toast.success('Ad variant created');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create ad variant';
      toast.error(message);
      throw error;
    }
  };

  const updateVariant = async (id: string, updates: Partial<AdVariant>): Promise<void> => {
    try {
      const updated = await updateAdVariantService(id, updates);
      setVariants((prev) => prev.map((v) => (v.id === id ? updated : v)));
      toast.success('Ad variant updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update ad variant';
      toast.error(message);
      throw error;
    }
  };

  const deleteVariant = async (id: string): Promise<void> => {
    const variant = variants.find((v) => v.id === id);
    try {
      await deleteAdVariantService(id);
      setVariants((prev) => prev.filter((v) => v.id !== id));
      toast.success(`${variant?.headline || 'Ad variant'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete ad variant';
      toast.error(message);
      throw error;
    }
  };

  const publishVariant = async (id: string): Promise<void> => {
    const variant = variants.find((v) => v.id === id);
    try {
      await updateAdVariantStatusService(id, 'published');
      setVariants((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: 'published' as const } : v))
      );
      toast.success(`${variant?.headline || 'Ad variant'} published`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to publish ad variant';
      toast.error(message);
      throw error;
    }
  };

  const rejectVariant = async (id: string): Promise<void> => {
    const variant = variants.find((v) => v.id === id);
    try {
      await updateAdVariantStatusService(id, 'draft');
      setVariants((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: 'draft' as const } : v))
      );
      toast.info(`${variant?.headline || 'Ad variant'} moved to draft`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update ad variant';
      toast.error(message);
      throw error;
    }
  };

  const setVariantLive = async (id: string): Promise<void> => {
    const variant = variants.find((v) => v.id === id);
    try {
      await updateAdVariantStatusService(id, 'live');

      const updatedVariants = variants.map((v) => ({
        ...v,
        status:
          v.id === id
            ? ('live' as const)
            : v.status === 'live'
              ? ('published' as const)
              : v.status,
      }));

      setVariants(updatedVariants);

      const liveVariant = updatedVariants.find((v) => v.id === id);
      if (liveVariant) {
        setCurrentLiveAd(liveVariant);
      }

      toast.success(`${variant?.headline || 'Ad variant'} is now live`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to set ad variant live';
      toast.error(message);
      throw error;
    }
  };

  const updateVariantStatus = async (id: string, status: AdVariantStatus): Promise<void> => {
    try {
      await updateAdVariantStatusService(id, status);
      setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update ad variant status';
      toast.error(message);
      throw error;
    }
  };

  const updateVariantPriority = async (id: string, priority: number): Promise<void> => {
    try {
      await updateVariant(id, { priority });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update priority';
      toast.error(message);
      throw error;
    }
  };

  const reorderVariants = async (startIndex: number, endIndex: number): Promise<void> => {
    const result = Array.from(variants);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);

    const updatedVariants = result.map((v, index) => ({
      ...v,
      priority: result.length - index,
    }));

    setVariants(updatedVariants);

    try {
      for (const variant of updatedVariants) {
        await updateVariant(variant.id, { priority: variant.priority });
      }
      toast.success('Variant order updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reorder variants';
      toast.error(message);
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

