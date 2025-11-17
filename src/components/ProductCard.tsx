import { useState } from 'react'
import { Edit2, Trash2, DollarSign } from 'lucide-react'
import type { Product } from '../types/dashboard'
import { getProductImageUrls } from '../utils/productHelpers'
import { Button } from './ui/button'
import { ImageCarousel } from './ImageCarousel'
import { useSupabaseProducts } from '../hooks/useSupabaseProducts'

interface ProductCardProps {
  product: Product
  onEdit: (product: Product) => void
}

export function ProductCard({ product, onEdit }: ProductCardProps) {
  const { deleteProduct } = useSupabaseProducts()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = async () => {
    try {
      await deleteProduct(product.id)
      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Failed to delete product:', error)
      setShowDeleteConfirm(false)
    }
  }

  const imageUrls = getProductImageUrls(product)

  return (
    <div className="relative">
      {showDeleteConfirm && (
        <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-white/95 p-4 backdrop-blur rounded-3xl">
          <p className="text-center text-sm font-medium text-charcoal">
            Delete {product.name}?
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowDeleteConfirm(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleDelete}
              className="rounded-full bg-red-500 hover:bg-red-600"
            >
              Delete
            </Button>
          </div>
        </div>
      )}
      
      <div className="group relative overflow-hidden rounded-3xl bg-white border border-black/10 hover:border-black/10 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-black/5 to-black/10">
          <ImageCarousel
            images={imageUrls}
            imageAlt={product.name}
            className="h-full w-full"
            aspectRatio="h-full"
          />
          
          {!product.inStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-charcoal">
                Out of Stock
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-12 pb-2 px-3 z-10">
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
          </div>
        </div>

        <div className="p-2.5 bg-white space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onEdit(product)}
              className="flex-1 rounded-full h-7 text-[11px] font-medium"
            >
              <Edit2 className="mr-1 h-3 w-3" />
              Edit
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowDeleteConfirm(true)}
              className="rounded-full hover:bg-red-50 hover:text-red-600 h-7 w-7 p-0"
              title="Delete"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
