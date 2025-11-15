import { useState, useRef } from 'react'
import { X, Upload, Star, Trash2 } from 'lucide-react'
import type { Product } from '../types/dashboard'
import { Button } from './ui/button'
import { useSupabaseProducts } from '../hooks/useSupabaseProducts'
import { toast } from 'sonner'

interface ProductEditModalProps {
  product: Product | null
  onClose: () => void
}

export function ProductEditModal({ product, onClose }: ProductEditModalProps) {
  const { updateProduct, updateAsset, deleteAsset, uploadProductImage } = useSupabaseProducts()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || 0,
    inStock: product?.inStock ?? true,
    assets: product?.assets || [],
  })

  if (!product) return null

  const handleSave = async () => {
    if (formData.assets.length === 0) {
      toast.error('Product must have at least one image')
      return
    }
    
    setIsSaving(true)
    try {
      await updateProduct(product.id, {
        name: formData.name,
        description: formData.description,
        price: formData.price,
        inStock: formData.inStock,
      })
      toast.success(`${formData.name} updated successfully`)
      onClose()
    } catch (error) {
      console.error('Error saving product:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleUploadImages = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`)
        continue
      }

      try {
        await uploadProductImage(product.id, file)
        toast.success(`${file.name} uploaded`)
      } catch (error) {
        console.error('Error uploading image:', error)
      }
    }
  }

  const handleSetPrimary = async (imageId: string) => {
    try {
      const currentPrimary = formData.assets.find((a) => a.isPrimary)
      
      if (currentPrimary && currentPrimary.id !== imageId) {
        await updateAsset(currentPrimary.id, product.id, { isPrimary: false })
      }
      
      await updateAsset(imageId, product.id, { isPrimary: true })
      
      setFormData((prev) => ({
        ...prev,
        assets: prev.assets.map((img) => ({
          ...img,
          isPrimary: img.id === imageId,
        })),
      }))
    } catch (error) {
      console.error('Error setting primary image:', error)
    }
  }

  const handleDeleteImage = async (imageId: string) => {
    if (formData.assets.length === 1) {
      toast.error('Product must have at least one image')
      return
    }

    try {
      const deletedImage = formData.assets.find((img) => img.id === imageId)
      const updatedImages = formData.assets.filter((img) => img.id !== imageId)
      
      if (deletedImage?.isPrimary && updatedImages.length > 0) {
        await updateAsset(updatedImages[0].id, product.id, { isPrimary: true })
      }
      
      await deleteAsset(imageId, product.id)

      setFormData((prev) => ({
        ...prev,
        assets: prev.assets.filter((img) => img.id !== imageId).map((img, idx) => ({
          ...img,
          isPrimary: deletedImage?.isPrimary && idx === 0 ? true : img.isPrimary,
        })),
      }))
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[32px] border border-black/10 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-black/10 px-8 py-6 flex-shrink-0">
          <h2 className="font-display text-2xl font-semibold text-charcoal">Edit Product</h2>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-black/40 transition-colors hover:bg-black/5 hover:text-charcoal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-8 py-6">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-charcoal">
                  Product Images ({formData.assets.length})
                </label>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleUploadImages}
                  className="rounded-full"
                >
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  Add Images
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div className="grid grid-cols-3 gap-3">
                {formData.assets.map((image) => (
                  <div
                    key={image.id}
                    className={`relative group rounded-2xl overflow-hidden border-2 ${
                      image.isPrimary ? 'border-amber' : 'border-black/10'
                    }`}
                  >
                    <div className="aspect-[3/4] bg-gradient-to-br from-black/5 to-black/10">
                      <img
                        src={image.url}
                        alt="Product"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const img = e.currentTarget
                          if (img.src.endsWith('/placeholder.svg')) return
                          img.src = '/placeholder.svg'
                        }}
                      />
                    </div>
                    
                    {image.isPrimary && (
                      <div className="absolute top-2 left-2 rounded-full bg-amber px-2 py-0.5 text-[10px] font-semibold text-white shadow-lg">
                        PRIMARY
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      {!image.isPrimary && (
                        <button
                          onClick={() => handleSetPrimary(image.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-amber text-white transition-transform hover:scale-110"
                          title="Set as primary"
                        >
                          <Star className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteImage(image.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white transition-transform hover:scale-110"
                        title="Delete image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Product Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-charcoal focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-charcoal focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-charcoal">Price</label>
              <input
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                className="w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-charcoal focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="inStock"
                checked={formData.inStock}
                onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                className="h-4 w-4 rounded border-black/20 text-amber focus:ring-amber/20"
              />
              <label htmlFor="inStock" className="text-sm font-medium text-charcoal">
                In Stock
              </label>
            </div>
          </div>
        </div>

        <div className="border-t border-black/10 px-8 py-6 flex gap-3 flex-shrink-0">
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1 rounded-full"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 rounded-full"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}
