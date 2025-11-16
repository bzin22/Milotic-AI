import { supabase } from '../../integrations/supabase/client';
import type { Product, ProductAsset } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type ProductRow = Database['public']['Tables']['products']['Row'];
type ProductInsert = Database['public']['Tables']['products']['Insert'];
type ProductAssetRow = Database['public']['Tables']['product_assets']['Row'];

const toDate = (value: string | null): Date => (value ? new Date(value) : new Date());

const mapProductAsset = (asset: ProductAssetRow): ProductAsset => ({
  id: asset.id,
  productId: asset.product_id,
  kind: asset.kind as ProductAsset['kind'],
  url: asset.url,
  thumbnailUrl: asset.thumbnail_url ?? undefined,
  aspectRatio: asset.aspect_ratio ?? undefined,
  focalPoint:
    asset.focal_point_x !== null && asset.focal_point_y !== null
      ? { x: asset.focal_point_x, y: asset.focal_point_y }
      : undefined,
  isPrimary: asset.is_primary ?? false,
  createdAt: toDate(asset.created_at),
});

const mapProductRow = (row: ProductRow, assets: ProductAssetRow[] = []): Product => {
  const relatedAssets = assets.filter((asset) => asset.product_id === row.id).map(mapProductAsset);

  return {
    id: row.id,
    storeBrandId: row.store_brand_id,
    name: row.name ?? '',
    description: row.description ?? '',
    price: Number(row.price ?? 0),
    inStock: row.in_stock ?? false,
    category: row.category ?? undefined,
    tags: row.tags ?? undefined,
    createdAt: toDate(row.created_at),
    assets: relatedAssets,
  };
};

/**
 * Fetch all products across all storeBrands.
 * @deprecated Use fetchProductsByStoreBrand() instead for better scoping.
 * This function is kept for potential admin/reporting features.
 */
export async function fetchProducts(): Promise<Product[]> {
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select('*')
    .order('name');

  if (productsError) {
    console.error('Error fetching products:', productsError);
    throw new Error(`Failed to fetch products: ${productsError.message}`);
  }

  const { data: assetsData, error: assetsError } = await supabase
    .from('product_assets')
    .select('*');

  if (assetsError) {
    console.error('Error fetching product assets:', assetsError);
    throw new Error(`Failed to fetch product assets: ${assetsError.message}`);
  }

  const safeProducts = productsData ?? [];
  const safeAssets = assetsData ?? [];

  return safeProducts.map((product) => mapProductRow(product, safeAssets));
}

export async function fetchProductsByStoreBrand(storeBrandId: string): Promise<Product[]> {
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select('*')
    .eq('store_brand_id', storeBrandId)
    .order('name');

  if (productsError) {
    console.error('Error fetching products:', productsError);
    throw new Error(`Failed to fetch products: ${productsError.message}`);
  }

  const safeProducts = productsData ?? [];
  const productIds = safeProducts.map((p) => p.id);

  if (productIds.length === 0) {
    return [];
  }

  const { data: assetsData, error: assetsError } = await supabase
    .from('product_assets')
    .select('*')
    .in('product_id', productIds);

  if (assetsError) {
    console.error('Error fetching product assets:', assetsError);
    throw new Error(`Failed to fetch product assets: ${assetsError.message}`);
  }

  const safeAssets = assetsData ?? [];

  return safeProducts.map((product) => mapProductRow(product, safeAssets));
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data: productData, error: productError } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (productError) {
    if (productError.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching product:', productError);
    throw new Error(`Failed to fetch product: ${productError.message}`);
  }

  const { data: assetsData, error: assetsError } = await supabase
    .from('product_assets')
    .select('*')
    .eq('product_id', id);

  if (assetsError) {
    console.error('Error fetching product assets:', assetsError);
    throw new Error(`Failed to fetch product assets: ${assetsError.message}`);
  }

  const safeAssets = assetsData ?? [];
  if (!productData) {
    return null;
  }

  return mapProductRow(productData, safeAssets);
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'assets'>): Promise<Product> {
  const insert: ProductInsert = {
    store_brand_id: product.storeBrandId,
    name: product.name,
    description: product.description,
    price: product.price,
    in_stock: product.inStock,
    category: product.category || null,
    tags: product.tags || null,
  };

  const { data, error } = await supabase
    .from('products')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating product:', error);
    throw new Error(`Failed to create product: ${error.message}`);
  }

  return mapProductRow(data);
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  const updateData: Database['public']['Tables']['products']['Update'] = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.price !== undefined) updateData.price = updates.price;
  if (updates.inStock !== undefined) updateData.in_stock = updates.inStock;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.tags !== undefined) updateData.tags = updates.tags;

  const { error } = await supabase
    .from('products')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product:', error);
    throw new Error(`Failed to update product: ${error.message}`);
  }

  const product = await fetchProductById(id);
  if (!product) {
    throw new Error(`Product not found after update: ${id}`);
  }

  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}
