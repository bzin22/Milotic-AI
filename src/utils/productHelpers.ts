import type { Product, ProductAsset, ProductAssetKind } from '../types/dashboard'

/**
 * Get the primary asset from a product's asset collection
 */
export function getPrimaryAsset(product: Product): ProductAsset | undefined {
  return product.assets.find((asset) => asset.isPrimary) || product.assets[0]
}

/**
 * Get the primary image URL from a product
 */
export function getPrimaryImageUrl(product: Product): string {
  const primary = getPrimaryAsset(product)
  return primary?.url || '/placeholder.svg'
}

/**
 * Get all image URLs from a product
 */
export function getProductImageUrls(product: Product): string[] {
  return product.assets.map((asset) => asset.url)
}

/**
 * Create a ProductAsset object from a URL
 */
export function createProductAsset(
  url: string,
  isPrimary: boolean = false,
  kind: ProductAssetKind = 'hero',
): ProductAsset {
  return {
    id: `img-${Date.now()}-${Math.random()}`,
    productId: '',
    kind,
    url,
    thumbnailUrl: url,
    aspectRatio: '4:5',
    focalPoint: { x: 0.5, y: 0.5 },
    isPrimary,
    createdAt: new Date(),
  }
}

/**
 * Convert legacy imageUrl to new assets array format
 * Useful for migration and backward compatibility
 */
export function migrateImageUrl(imageUrl: string): ProductAsset[] {
  return [
    {
      ...createProductAsset(imageUrl, true),
    },
  ]
}
