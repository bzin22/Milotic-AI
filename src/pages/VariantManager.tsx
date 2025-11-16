import { useState } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { Sparkles, Search, ImageIcon, Edit2 } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { AdVariantCard } from '../components/AdVariantCard'
import { AdVariantPreviewModal } from '../components/AdVariantPreviewModal'
import { ProductSelectorModal } from '../components/ProductSelectorModal'
import { VariantOptionsModal } from '../components/VariantOptionsModal'
import { StyleReferenceEditModal } from '../components/StyleReferenceEditModal'
import { useInitializeLocationData } from '../hooks/useInitializeLocationData'
import { variantFilterAtom, currentStoreBrandAtom, styleReferencesAtom } from '../store/atoms'
import { filteredAdVariantsAtom } from '../store/selectors'
import type { AdVariant, AdVariantStatus, Product, StyleReference } from '../types/dashboard'
import { toast } from 'sonner'
import { generateVariantOptions, isOpenAIConfigured, isGeminiConfigured, type VariantOption } from '../services/aiService'
import { useSupabaseAdVariants } from '../hooks/useSupabaseAdVariants'

export function VariantManager() {
  useInitializeLocationData()
  
  const [filters, setFilters] = useAtom(variantFilterAtom)
  const variants = useAtomValue(filteredAdVariantsAtom)
  const currentStoreBrand = useAtomValue(currentStoreBrandAtom)
  const styleReferences = useAtomValue(styleReferencesAtom)
  const [search, setSearch] = useState('')
  const { addVariant } = useSupabaseAdVariants()
  const [previewVariant, setPreviewVariant] = useState<AdVariant | null>(null)
  const [showProductSelector, setShowProductSelector] = useState(false)
  const [showVariantOptions, setShowVariantOptions] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedStyleRef, setSelectedStyleRef] = useState<StyleReference | null>(null)
  const [editingStyleRef, setEditingStyleRef] = useState<StyleReference | null>(null)
  
  

  const statusOptions: { value: AdVariantStatus | ''; label: string }[] = [
    { value: '', label: 'All' },
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
    { value: 'live', label: 'Live' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'archived', label: 'Archived' },
  ]

  const setStatusFilter = (status: AdVariantStatus | '') => {
    // Single-select behavior: set to empty array for "All", or array with single status
    if (status === '') {
      setFilters({ ...filters, status: [] })
    } else {
      setFilters({ ...filters, status: [status] })
    }
  }

  const handleGenerateVariants = () => {
    if (!isOpenAIConfigured()) {
      toast.error('OpenAI API key not configured. Please add VITE_OPENAI_API_KEY to your .env.local file.')
      return
    }
    if (!isGeminiConfigured()) {
      toast.error('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env.local file.')
      return
    }
    setShowProductSelector(true)
  }

  const handleProductSelected = async (
    product: Product,
    count: number,
    customPrompt?: string,
    selectedContexts?: string[],
    styleReference?: StyleReference
  ) => {
    setIsGenerating(true)
    setSelectedProduct(product)
    setSelectedStyleRef(styleReference || null)

    try {
      // Extract theme description from storeBrand settings
      const themeDescription = currentStoreBrand?.settings?.themeDescription

      // Step 1: Generate variant options with OpenAI (with theme description)
      const options = await generateVariantOptions(
        product,
        count,
        customPrompt,
        selectedContexts,
        themeDescription
      )
      setVariantOptions(options)
      setShowVariantOptions(true)
      setShowProductSelector(false)
      
      toast.success(`Generated ${count} variant option${count > 1 ? 's' : ''}!`, {
        description: 'Select which ones to generate images for.'
      })
    } catch (error) {
      console.error('Error generating variant options:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate variant options'
      toast.error(errorMessage)
    } finally {
      setIsGenerating(false)
    }
  }

  const handleVariantsCreated = async (variants: Omit<AdVariant, 'id' | 'createdAt'>[]) => {
    // Add font settings from storeBrand to each variant
    const titleFont = currentStoreBrand?.settings?.titleFont
    const bodyFont = currentStoreBrand?.settings?.bodyFont
    
    const variantsWithFonts = variants.map(variant => ({
      ...variant,
      titleFont,
      bodyFont,
    }))

    // Save all variants to database
    try {
      await Promise.all(variantsWithFonts.map(variant => addVariant(variant)))
      
      toast.success(
        `Created ${variants.length} ad${variants.length > 1 ? 's' : ''}!`,
        {
          description: 'Review them in the draft section.',
        }
      )

      // Close modal and reset state
      setShowVariantOptions(false)
      setVariantOptions([])
      setSelectedProduct(null)
      setSelectedStyleRef(null)
    } catch (error) {
      console.error('Error saving variants:', error)
      // Individual errors are already shown by addVariant via toast
    }
  }

  const handleBackToProductSelection = () => {
    // Go back to product selector from variant options
    setShowVariantOptions(false)
    setShowProductSelector(true)
  }

  const filteredVariants = variants.filter((variant) => {
    return (
      search === '' ||
      variant.headline.toLowerCase().includes(search.toLowerCase()) ||
      variant.bodyText.toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <DashboardLayout 
      title="Ads" 
      subtitle="Manage and approve your AI-generated ads"
    >
      <div className="p-8 space-y-6 relative">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ads..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              {statusOptions.map((option) => {
                const isActive = option.value === '' 
                  ? filters.status.length === 0 
                  : filters.status.includes(option.value)
                
                return (
                  <button
                    key={option.value}
                    onClick={() => setStatusFilter(option.value)}
                    className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-charcoal text-white'
                        : 'text-black/60 hover:text-charcoal'
                    }`}
                  >
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          <button
            onClick={handleGenerateVariants}
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
          >
            <Sparkles className="h-4 w-4" />
            Generate Ads
          </button>
        </div>

        {/* Style References Gallery */}
        {styleReferences.length > 0 && (
          <div className="rounded-2xl border border-black/10 bg-white/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-600">
                  <ImageIcon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-charcoal">
                    Style References
                  </h3>
                  <p className="text-xs text-black/60">
                    {styleReferences.length} style{styleReferences.length !== 1 ? 's' : ''} available for generation
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {styleReferences.slice(0, 10).map((styleRef) => (
                <div
                  key={styleRef.id}
                  className="flex-shrink-0 w-32 group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden border border-black/10 group-hover:border-amber/30 transition-all">
                    <img
                      src={styleRef.thumbnailUrl || styleRef.imageUrl}
                      alt={styleRef.name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    {/* Edit Icon on Hover */}
                    <button
                      onClick={() => setEditingStyleRef(styleRef)}
                      className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-charcoal backdrop-blur-sm shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-white hover:scale-110"
                      title="Edit style reference"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs font-medium text-charcoal line-clamp-1">{styleRef.name}</p>
                  {styleRef.tags.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {styleRef.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="inline-flex rounded-full bg-purple-100 px-1.5 py-0.5 text-[10px] text-purple-700">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {styleReferences.length > 10 && (
                <div className="flex-shrink-0 w-32 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-sm font-medium text-black/60">+{styleReferences.length - 10}</p>
                    <p className="text-xs text-black/40">more styles</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {filteredVariants.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber/10">
              <Sparkles className="h-8 w-8 text-amber" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              No ads found
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {variants.length === 0 ? 'Generate new ads to get started' : 'Try adjusting your filters'}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-black/60">
                Showing {filteredVariants.length} of {variants.length} ad{variants.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
              {filteredVariants.map((variant) => (
                <AdVariantCard
                  key={variant.id}
                  variant={variant}
                  onPreview={setPreviewVariant}
                  storeBrand={currentStoreBrand}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {previewVariant && (
        <AdVariantPreviewModal 
          variant={previewVariant} 
          onClose={() => setPreviewVariant(null)}
          storeBrand={currentStoreBrand}
        />
      )}
      
      {showProductSelector && (
        <ProductSelectorModal
          onSelect={handleProductSelected}
          onClose={() => {
            setShowProductSelector(false)
          }}
          isGenerating={isGenerating}
        />
      )}
      
      {showVariantOptions && selectedProduct && (
        <VariantOptionsModal
          options={variantOptions}
          product={selectedProduct}
          styleReference={selectedStyleRef || undefined}
          onClose={() => {
            setShowVariantOptions(false)
            setVariantOptions([])
            setSelectedProduct(null)
            setSelectedStyleRef(null)
          }}
          onBack={handleBackToProductSelection}
          onVariantsCreated={handleVariantsCreated}
        />
      )}

      {editingStyleRef && (
        <StyleReferenceEditModal
          styleReference={editingStyleRef}
          onClose={() => setEditingStyleRef(null)}
        />
      )}
    </DashboardLayout>
  )
}
