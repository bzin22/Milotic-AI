import { useAtom, useSetAtom } from 'jotai'
import { adVariantsAtom, currentLiveAdAtom } from '../store/atoms'
import type { AdVariant, AdVariantStatus } from '../types/dashboard'
import { toast } from 'sonner'

export function useAdVariants() {
  const [variants, setVariants] = useAtom(adVariantsAtom)
  const setCurrentLiveAd = useSetAtom(currentLiveAdAtom)

  const addVariant = (variant: AdVariant) => {
    setVariants((prev) => [variant, ...prev])
    toast.success('Ad variant created')
  }

  const updateVariant = (id: string, updates: Partial<AdVariant>) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates } : v))
    )
    toast.success('Ad variant updated')
  }

  const deleteVariant = (id: string) => {
    const variant = variants.find((v) => v.id === id)
    setVariants((prev) => prev.filter((v) => v.id !== id))
    toast.success(`${variant?.headline || 'Ad variant'} deleted`)
  }

  const publishVariant = (id: string) => {
    const variant = variants.find((v) => v.id === id)
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'published' as const } : v))
    )
    toast.success(`${variant?.headline || 'Ad variant'} published`)
  }

  const rejectVariant = (id: string) => {
    const variant = variants.find((v) => v.id === id)
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'draft' as const } : v))
    )
    toast.info(`${variant?.headline || 'Ad variant'} moved to draft`)
  }

  const setVariantLive = (id: string) => {
    const variant = variants.find((v) => v.id === id)
    setVariants((prev) =>
      prev.map((v) => ({
        ...v,
        status: v.id === id ? ('live' as const) : v.status === 'live' ? ('published' as const) : v.status,
      }))
    )
    const liveVariant = variants.find((v) => v.id === id)
    if (liveVariant) {
      setCurrentLiveAd({ ...liveVariant, status: 'live' })
    }
    toast.success(`${variant?.headline || 'Ad variant'} is now live`)
  }

  const updateVariantStatus = (id: string, status: AdVariantStatus) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status } : v))
    )
  }

  const updateVariantPriority = (id: string, priority: number) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, priority } : v))
    )
  }

  const reorderVariants = (startIndex: number, endIndex: number) => {
    const result = Array.from(variants)
    const [removed] = result.splice(startIndex, 1)
    result.splice(endIndex, 0, removed)
    
    // Update priorities based on new order
    const updatedVariants = result.map((v, index) => ({
      ...v,
      priority: result.length - index,
    }))
    
    setVariants(updatedVariants)
    toast.success('Variant order updated')
  }

  const getVariantById = (id: string) => {
    return variants.find((v) => v.id === id)
  }

  const getVariantsByProduct = (productId: string) => {
    return variants.filter((v) => v.productId === productId)
  }

  const getVariantsByStatus = (status: AdVariantStatus) => {
    return variants.filter((v) => v.status === status)
  }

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
  }
}

