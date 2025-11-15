import { supabase } from '../../integrations/supabase/client';
import type { Product } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type ProductRow = Database['public']['Tables']['products']['Row'];
type ProductInsert = Database['public']['Tables']['products']['Insert'];

/**
 * Fetch all products across all restaurants.
 * @deprecated Use fetchProductsByRestaurant() instead for better scoping.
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

  return productsData.map((product) => ({
    id: product.id,
    restaurantId: product.restaurant_id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    inStock: product.in_stock,
    category: product.category || undefined,
    tags: product.tags || undefined,
    createdAt: new Date(product.created_at),
    assets: assetsData
      .filter((asset) => asset.product_id === product.id)
      .map((asset) => ({
        id: asset.id,
        productId: asset.product_id,
        kind: asset.kind as 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo',
        url: asset.url,
        thumbnailUrl: asset.thumbnail_url || undefined,
        aspectRatio: asset.aspect_ratio,
        focalPoint: { x: asset.focal_point_x, y: asset.focal_point_y },
        isPrimary: asset.is_primary,
        createdAt: new Date(asset.created_at),
      })),
  }));
}

export async function fetchProductsByRestaurant(restaurantId: string): Promise<Product[]> {
  const { data: productsData, error: productsError } = await supabase
    .from('products')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('name');

  if (productsError) {
    console.error('Error fetching products:', productsError);
    throw new Error(`Failed to fetch products: ${productsError.message}`);
  }

  const productIds = productsData.map((p) => p.id);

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

  return productsData.map((product) => ({
    id: product.id,
    restaurantId: product.restaurant_id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    inStock: product.in_stock,
    category: product.category || undefined,
    tags: product.tags || undefined,
    createdAt: new Date(product.created_at),
    assets: assetsData
      .filter((asset) => asset.product_id === product.id)
      .map((asset) => ({
        id: asset.id,
        productId: asset.product_id,
        kind: asset.kind as 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo',
        url: asset.url,
        thumbnailUrl: asset.thumbnail_url || undefined,
        aspectRatio: asset.aspect_ratio,
        focalPoint: { x: asset.focal_point_x, y: asset.focal_point_y },
        isPrimary: asset.is_primary,
        createdAt: new Date(asset.created_at),
      })),
  }));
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

  return {
    id: productData.id,
    restaurantId: productData.restaurant_id,
    name: productData.name,
    description: productData.description,
    price: Number(productData.price),
    inStock: productData.in_stock,
    category: productData.category || undefined,
    tags: productData.tags || undefined,
    createdAt: new Date(productData.created_at),
    assets: assetsData.map((asset) => ({
      id: asset.id,
      productId: asset.product_id,
      kind: asset.kind as 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo',
      url: asset.url,
      thumbnailUrl: asset.thumbnail_url || undefined,
      aspectRatio: asset.aspect_ratio,
      focalPoint: { x: asset.focal_point_x, y: asset.focal_point_y },
      isPrimary: asset.is_primary,
      createdAt: new Date(asset.created_at),
    })),
  };
}

export async function createProduct(product: Omit<Product, 'id' | 'createdAt' | 'assets'>): Promise<Product> {
  const insert: ProductInsert = {
    restaurant_id: product.restaurantId,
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

  return {
    id: data.id,
    restaurantId: data.restaurant_id,
    name: data.name,
    description: data.description,
    price: Number(data.price),
    inStock: data.in_stock,
    category: data.category || undefined,
    tags: data.tags || undefined,
    createdAt: new Date(data.created_at),
    assets: [],
  };
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  const updateData: Database['public']['Tables']['products']['Update'] = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.price !== undefined) updateData.price = updates.price;
  if (updates.inStock !== undefined) updateData.in_stock = updates.inStock;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.tags !== undefined) updateData.tags = updates.tags;

  const { data, error } = await supabase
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

