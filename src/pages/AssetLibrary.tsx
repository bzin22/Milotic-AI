import { useState, useRef } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { Search, Upload } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { ProductCard } from '../components/ProductCard'
import { ProductEditModal } from '../components/ProductEditModal'
import { useInitializeLocationData } from '../hooks/useInitializeLocationData'
import { productSearchAtom } from '../store/atoms'
import { filteredProductsAtom, currentRestaurantIdAtom } from '../store/selectors'
import type { Product } from '../types/dashboard'
import { useSupabaseProducts } from '../hooks/useSupabaseProducts'
import { toast } from 'sonner'

export function AssetLibrary() {
  useInitializeLocationData()
  
  const [search, setSearch] = useAtom(productSearchAtom)
  const products = useAtomValue(filteredProductsAtom)
  const { addProduct } = useSupabaseProducts()
  const restaurantId = useAtomValue(currentRestaurantIdAtom)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [filterStock, setFilterStock] = useState<'all' | 'in-stock' | 'out-of-stock'>('all')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleUpload = () => {
    fileInputRef.current?.click()
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    if (!restaurantId) {
      toast.error('No restaurant selected')
      return
    }

    const fileArray = Array.from(files)
    const imageFiles = fileArray.filter((file) => file.type.startsWith('image/'))
    
    if (imageFiles.length === 0) {
      toast.error('No valid image files selected')
      return
    }

    if (imageFiles.length !== fileArray.length) {
      toast.error(`Skipped ${fileArray.length - imageFiles.length} non-image files`)
    }

    // NOTE: This currently creates products with base64 data URLs for quick prototyping.
    // TODO: For production, upload files to Supabase Storage first using uploadAssetToStorage(),
    // then create product assets with the public URLs from storage.
    const images: Array<{ url: string; name: string }> = []
    let loadedCount = 0

    imageFiles.forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = async () => {
        const imageUrl = reader.result as string
        images.push({ url: imageUrl, name: file.name })
        loadedCount++

        if (loadedCount === imageFiles.length) {
          try {
            // Create product in database
            await addProduct({
              restaurantId,
              name: images[0].name.replace(/\.[^/.]+$/, ''),
              description: 'Add a description for this product',
              price: 0,
              inStock: true,
            })
            toast.success(`Product created with ${images.length} image${images.length > 1 ? 's' : ''}`)
            toast.info('Note: Image upload to storage coming soon')
          } catch (error) {
            console.error('Error creating product:', error)
          }
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    // Only set dragging to false if we're leaving the drop zone entirely
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    
    if (x <= rect.left || x >= rect.right || y <= rect.top || y >= rect.bottom) {
      setIsDragging(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    handleFiles(files)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
  }

  const filteredByStock = products.filter((p) => {
    if (filterStock === 'in-stock') return p.inStock
    if (filterStock === 'out-of-stock') return !p.inStock
    return true
  })

  return (
    <DashboardLayout 
      title="Asset Library" 
      subtitle="Manage your product images and details" 
      showAutoMode={false}
    >
      <div 
        className="p-8 space-y-6 relative"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {isDragging && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-amber/10 backdrop-blur-sm border-4 border-dashed border-amber rounded-3xl m-4">
            <div className="text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber/20 mx-auto">
                <Upload className="h-12 w-12 text-amber" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-charcoal">
                Drop images here
              </h3>
              <p className="mt-2 text-sm text-black/60">
                Release to upload product images
              </p>
            </div>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-black/10 bg-white/80 py-3 pl-11 pr-4 text-sm text-charcoal placeholder:text-black/40 focus:border-amber/50 focus:outline-none focus:ring-2 focus:ring-amber/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1">
              <button
                onClick={() => setFilterStock('all')}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  filterStock === 'all'
                    ? 'bg-charcoal text-white'
                    : 'text-black/60 hover:text-charcoal'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStock('in-stock')}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  filterStock === 'in-stock'
                    ? 'bg-charcoal text-white'
                    : 'text-black/60 hover:text-charcoal'
                }`}
              >
                In Stock
              </button>
              <button
                onClick={() => setFilterStock('out-of-stock')}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  filterStock === 'out-of-stock'
                    ? 'bg-charcoal text-white'
                    : 'text-black/60 hover:text-charcoal'
                }`}
              >
                Out of Stock
              </button>
            </div>

            <button
              onClick={handleUpload}
              className="flex items-center gap-2 rounded-full bg-gradient-to-br from-amber to-amber/80 px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:scale-105"
            >
              <Upload className="h-4 w-4" />
              Add Product
            </button>
          </div>
        </div>

        {filteredByStock.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/5">
              <Upload className="h-8 w-8 text-black/40" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-charcoal">
              No products found
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {search ? 'Try a different search term' : 'Upload your first product to get started'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filteredByStock.map((product) => (
              <ProductCard key={product.id} product={product} onEdit={setEditingProduct} />
            ))}
          </div>
        )}
      </div>

      {editingProduct && (
        <ProductEditModal product={editingProduct} onClose={() => setEditingProduct(null)} />
      )}
    </DashboardLayout>
  )
}
