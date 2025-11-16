import { useAtom, useSetAtom } from 'jotai'
import { productsAtom, selectedProductAtom } from '../store/atoms'
import type { Product } from '../types/dashboard'
import { toast } from 'sonner'

export function useProducts() {
  const [products, setProducts] = useAtom(productsAtom)
  const setSelectedProduct = useSetAtom(selectedProductAtom)

  const addProduct = (product: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct = {
      ...product,
      id: `prod-${Date.now()}`,
      createdAt: new Date(),
    } as Product
    setProducts((prev) => [newProduct, ...prev])
    toast.success(`${product.name} added`)
    return newProduct
  }

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    )
    toast.success('Product updated')
  }

  const deleteProduct = (id: string) => {
    const product = products.find((p) => p.id === id)
    setProducts((prev) => prev.filter((p) => p.id !== id))
    toast.success(`${product?.name || 'Product'} deleted`)
  }

  const toggleStock = (id: string) => {
    const product = products.find((p) => p.id === id)
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, inStock: !p.inStock } : p
      )
    )
    const newStatus = product?.inStock ? 'out of stock' : 'in stock'
    toast.success(`${product?.name || 'Product'} marked ${newStatus}`)
  }

  const getProductById = (id: string) => {
    return products.find((p) => p.id === id)
  }

  const getInStockProducts = () => {
    return products.filter((p) => p.inStock)
  }

  const getOutOfStockProducts = () => {
    return products.filter((p) => !p.inStock)
  }

  const selectProduct = (product: Product | null) => {
    setSelectedProduct(product)
  }

  const uploadProductImage = async (_productId: string, file: File): Promise<void> => {
    // Mock image upload - in production this would upload to storage
    return new Promise((resolve) => {
      setTimeout(() => {
        const reader = new FileReader()
        reader.onloadend = () => {
          // TODO: Properly handle image uploads with images array
          // const imageUrl = reader.result as string
          resolve()
        }
        reader.readAsDataURL(file)
      }, 1000)
    })
  }

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleStock,
    getProductById,
    getInStockProducts,
    getOutOfStockProducts,
    selectProduct,
    uploadProductImage,
  }
}
