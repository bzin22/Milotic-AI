import { useState } from 'react'
import { useAtomValue } from 'jotai'
import { X, Loader2, Check, ChevronRight, ChevronLeft, Sparkles, DollarSign, Upload, ImageIcon, Edit2 } from 'lucide-react'
import { productsAtom, styleReferencesAtom } from '../store/atoms'
import { getPrimaryImageUrl } from '../utils/productHelpers'
import type { Product, StyleReference } from '../types/dashboard'
import { Button } from './ui/button'
import { PortraitCard } from './PortraitCard'
import { StyleReferenceUploadModal } from './StyleReferenceUploadModal'
import { StyleReferenceEditModal } from './StyleReferenceEditModal'

interface ProductSelectorModalProps {
  onSelect: (product: Product, count: number, customPrompt?: string, selectedContexts?: string[], styleReference?: StyleReference) => void
  onClose: () => void
  isGenerating?: boolean
}

const contextOptions = [
  { id: 'cold-weather', label: 'Cold Weather', icon: '❄️' },
  { id: 'hot-weather', label: 'Hot Weather', icon: '☀️' },
  { id: 'rain', label: 'Rainy', icon: '🌧️' },
  { id: 'early-morning', label: 'Early Morning', icon: '🌅' },
  { id: 'lunch-rush', label: 'Lunch Rush', icon: '🍽️' },
  { id: 'evening', label: 'Evening', icon: '🌆' },
  { id: 'commuters', label: 'Commuters', icon: '🚇' },
  { id: 'students', label: 'Students', icon: '🎓' },
  { id: 'office-workers', label: 'Office Workers', icon: '💼' },
  { id: 'weekend', label: 'Weekend', icon: '🎉' },
]

type WizardStep = 'select-product' | 'select-style' | 'configure' | 'review'

export function ProductSelectorModal({ 
  onSelect, 
  onClose,
  isGenerating = false,
}: ProductSelectorModalProps) {
  const products = useAtomValue(productsAtom)
  const styleReferences = useAtomValue(styleReferencesAtom)
  const [currentStep, setCurrentStep] = useState<WizardStep>('select-product')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedStyleRef, setSelectedStyleRef] = useState<StyleReference | null>(null)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [editingStyleRef, setEditingStyleRef] = useState<StyleReference | null>(null)
  const [variantCount, setVariantCount] = useState(3)
  const [customPrompt, setCustomPrompt] = useState('')
  const [selectedContexts, setSelectedContexts] = useState<string[]>([])

  const toggleContext = (contextId: string) => {
    setSelectedContexts(prev => 
      prev.includes(contextId) 
        ? prev.filter(id => id !== contextId)
        : [...prev, contextId]
    )
  }

  const handleGenerate = () => {
    if (selectedProduct) {
      onSelect(selectedProduct, variantCount, customPrompt, selectedContexts, selectedStyleRef || undefined)
    }
  }

  const handleNextToStyle = () => {
    if (selectedProduct) {
      setCurrentStep('select-style')
    }
  }

  const handleNextToConfig = () => {
    setCurrentStep('configure')
  }

  const handleSkipStyle = () => {
    setSelectedStyleRef(null)
    setCurrentStep('configure')
  }

  const handleBackToProduct = () => {
    setCurrentStep('select-product')
  }

  const handleBackToStyle = () => {
    setCurrentStep('select-style')
  }

  const getStepTitle = () => {
    if (isGenerating) return 'Generating Options...'
    if (currentStep === 'select-product') return 'Select Product'
    if (currentStep === 'select-style') return 'Select Style Reference'
    if (currentStep === 'configure') return 'Configure Generation'
    return 'Generate Ads'
  }

  const getStepDescription = () => {
    if (isGenerating) return 'AI is creating variant options...'
    if (currentStep === 'select-product') return 'Choose a product to create ads for'
    if (currentStep === 'select-style') return 'Choose a style reference or skip to continue'
    if (currentStep === 'configure') return 'Customize your AI-generated ads'
    return 'Configure generation settings'
  }

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGenerating) {
          onClose()
        }
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-3xl border border-black/10 bg-white/95 shadow-2xl backdrop-blur flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-8 py-6 flex-shrink-0">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-2xl font-semibold text-charcoal">
                {getStepTitle()}
              </h2>
              {selectedProduct && currentStep !== 'select-product' && (
                <span className="rounded-full bg-amber/10 px-3 py-1 text-xs font-medium text-amber">
                  {selectedProduct.name}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-black/60">
              {getStepDescription()}
            </p>
            
            {/* Step Indicator */}
            {!isGenerating && (
              <div className="mt-3 flex items-center gap-2">
                <div className={`flex h-2 w-12 rounded-full ${currentStep === 'select-product' ? 'bg-amber' : 'bg-amber/30'}`} />
                <div className={`flex h-2 w-12 rounded-full ${currentStep === 'select-style' ? 'bg-amber' : currentStep === 'configure' ? 'bg-amber/30' : 'bg-black/10'}`} />
                <div className={`flex h-2 w-12 rounded-full ${currentStep === 'configure' ? 'bg-amber' : 'bg-black/10'}`} />
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="flex h-10 w-10 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal disabled:opacity-50"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-8 flex-1">
          {/* STEP 1: Select Product */}
          {currentStep === 'select-product' && !isGenerating && (
            products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <p className="text-center text-black/60">
                  No products available. Please add products first.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((product) => {
                  const isSelected = selectedProduct?.id === product.id
                  return (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      className={`relative transition-all ${
                        isSelected ? 'ring-2 ring-amber ring-offset-2 rounded-3xl' : ''
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-amber text-white z-[30] shadow-lg">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                      <PortraitCard
                        imageUrl={getPrimaryImageUrl(product)}
                        imageAlt={product.name}
                        topBadge={
                          <span
                            className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium border ${
                              product.inStock
                                ? 'bg-green-100/90 text-green-700 border-green-200'
                                : 'bg-gray-100/90 text-gray-700 border-gray-200'
                            }`}
                          >
                            {product.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        }
                        overlayContent={
                          <>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3 className="font-display text-sm font-semibold text-white line-clamp-2 leading-tight">
                                {product.name}
                              </h3>
                              <div className="flex items-center gap-0.5 text-amber shrink-0">
                                <DollarSign className="h-3.5 w-3.5" />
                                <span className="font-semibold text-sm">{product.price.toFixed(2)}</span>
                              </div>
                            </div>
                            <p className="text-[11px] text-white/80 line-clamp-2 leading-relaxed">{product.description}</p>
                          </>
                        }
                        className={isSelected ? 'border-transparent' : ''}
                      />
                    </button>
                  )
                })}
              </div>
            )
          )}

          {/* STEP 2: Select Style Reference */}
          {currentStep === 'select-style' && !isGenerating && (
            styleReferences.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber/10 mb-6">
                  <ImageIcon className="h-12 w-12 text-amber" />
                </div>
                <h3 className="font-display text-xl font-semibold text-charcoal mb-2">
                  No Style References Yet
                </h3>
                <p className="text-center text-sm text-black/60 max-w-md mb-6">
                  Upload example ad images to guide AI generation. Style references help maintain consistent branding across your ads.
                </p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105"
                >
                  <Upload className="h-4 w-4" />
                  Upload First Style
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <p className="text-sm text-black/60">
                    Select a style to guide image generation, or skip to proceed without one
                  </p>
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-2 rounded-full border border-amber/30 bg-amber/5 px-4 py-2 text-xs font-medium text-amber transition-all hover:bg-amber/10"
                  >
                    <Upload className="h-3 w-3" />
                    Upload New
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {styleReferences.map((styleRef) => {
                    const isSelected = selectedStyleRef?.id === styleRef.id
                    return (
                      <div key={styleRef.id} className="relative">
                        <button
                          onClick={() => setSelectedStyleRef(isSelected ? null : styleRef)}
                          className={`w-full relative group rounded-2xl border-2 overflow-hidden transition-all ${
                            isSelected ? 'border-amber ring-2 ring-amber/20' : 'border-black/10 hover:border-amber/30'
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-amber text-white shadow-lg">
                              <Check className="h-4 w-4" />
                            </div>
                          )}
                          <div className="aspect-[2/3] relative">
                            <img
                              src={styleRef.thumbnailUrl || styleRef.imageUrl}
                              alt={styleRef.name}
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        <div className="p-3 bg-white">
                          <h4 className="font-medium text-sm text-charcoal line-clamp-1">{styleRef.name}</h4>
                          {styleRef.description && (
                            <p className="text-xs text-black/60 line-clamp-1 mt-1">{styleRef.description}</p>
                          )}
                          {styleRef.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {styleRef.tags.slice(0, 2).map((tag) => (
                                <span key={tag} className="inline-flex rounded-full bg-amber/10 px-2 py-0.5 text-xs text-amber">
                                  {tag}
                                </span>
                              ))}
                              {styleRef.tags.length > 2 && (
                                <span className="inline-flex rounded-full bg-black/5 px-2 py-0.5 text-xs text-black/40">
                                  +{styleRef.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        </button>
                        {/* Edit Icon */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingStyleRef(styleRef);
                          }}
                          className="absolute top-2 left-2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-charcoal backdrop-blur-sm shadow-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-white hover:scale-110"
                          title="Edit style reference"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          )}

          {/* STEP 3: Configure Generation */}
          {currentStep === 'configure' && !isGenerating && (
            <div className="space-y-6">
              {/* Ad Count */}
              <div className="rounded-2xl border border-black/10 bg-white/80 p-6">
                <label className="block text-sm font-medium text-charcoal mb-3">
                  Number of ads to generate
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      onClick={() => setVariantCount(num)}
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-medium transition-all ${
                        variantCount === num
                          ? 'bg-gradient-to-br from-amber to-amber/80 text-white shadow-lg scale-110'
                          : 'border border-black/10 bg-white/80 text-charcoal hover:border-amber/30 hover:bg-amber/5'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-black/40">
                  More ads = better coverage of different contexts and audiences
                </p>
              </div>


              {/* Custom Prompt */}
              <div className="rounded-2xl border border-black/10 bg-white/80 p-6">
                <label className="block text-sm font-medium text-charcoal mb-3">
                  Custom Prompt (Optional)
                </label>
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Add specific instructions for the AI... e.g., 'Focus on health benefits' or 'Use playful, energetic tone'"
                  className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20 resize-none"
                  rows={3}
                />
              </div>

              {/* Context Options */}
              <div className="rounded-2xl border border-black/10 bg-white/80 p-6">
                <label className="block text-sm font-medium text-charcoal mb-3">
                  Target Contexts (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {contextOptions.map((option) => {
                    const isSelected = selectedContexts.includes(option.id)
                    return (
                      <button
                        key={option.id}
                        onClick={() => toggleContext(option.id)}
                        className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-all ${
                          isSelected
                            ? 'bg-gradient-to-br from-amber to-amber/80 text-white shadow-md'
                            : 'border border-black/10 bg-white text-charcoal hover:border-amber/30 hover:bg-amber/5'
                        }`}
                      >
                        <span>{option.icon}</span>
                        <span>{option.label}</span>
                        {isSelected && (
                          <Check className="h-3 w-3" />
                        )}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-xs text-black/40">
                  Select contexts to generate ads optimized for specific conditions
                </p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber/20 mx-auto">
                <Loader2 className="h-12 w-12 text-amber animate-spin" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-charcoal">
                Creating Variant Options ✨
              </h3>
              <p className="mt-2 text-sm text-black/60">
                Generating {variantCount} variant option{variantCount > 1 ? 's' : ''} for {selectedProduct?.name}...
              </p>
              <p className="mt-1 text-xs text-black/40">
                This may take a moment...
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-black/10 px-8 py-6 flex-shrink-0">
          {/* Step 1: Product Selection Footer */}
          {currentStep === 'select-product' && !isGenerating && (
            <>
              <div className="text-sm text-black/60">
                {selectedProduct ? (
                  <span>
                    <strong className="text-charcoal">{selectedProduct.name}</strong> selected
                  </span>
                ) : (
                  <span>Select a product to continue</span>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={onClose}
                  variant="secondary"
                  className="rounded-full"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleNextToStyle}
                  disabled={!selectedProduct}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  Next: Style
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {/* Step 2: Style Selection Footer */}
          {currentStep === 'select-style' && !isGenerating && (
            <>
              <Button
                onClick={handleBackToProduct}
                variant="secondary"
                className="flex items-center gap-2 rounded-full"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSkipStyle}
                  variant="secondary"
                  className="rounded-full"
                >
                  Skip Style
                </Button>
                <Button
                  onClick={handleNextToConfig}
                  disabled={!selectedStyleRef}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  Next: Configure
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {/* Step 3: Configure Footer */}
          {currentStep === 'configure' && !isGenerating && (
            <>
              <Button
                onClick={handleBackToStyle}
                variant="secondary"
                className="flex items-center gap-2 rounded-full"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="text-sm text-black/60">
                  {variantCount} variant{variantCount !== 1 ? 's' : ''} • {selectedProduct?.name}
                </div>
                <Button
                  onClick={handleGenerate}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 hover:scale-105"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate Options
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      {showUploadModal && (
        <StyleReferenceUploadModal
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={() => setShowUploadModal(false)}
        />
      )}

      {editingStyleRef && (
        <StyleReferenceEditModal
          styleReference={editingStyleRef}
          onClose={() => setEditingStyleRef(null)}
        />
      )}
    </div>
  )
}
