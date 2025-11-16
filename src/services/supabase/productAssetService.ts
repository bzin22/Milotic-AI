import { supabase } from '../../integrations/supabase/client';
import type { ProductAsset } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type ProductAssetRow = Database['public']['Tables']['product_assets']['Row'];
type ProductAssetInsert = Database['public']['Tables']['product_assets']['Insert'];

function mapRowToProductAsset(row: ProductAssetRow): ProductAsset {
  return {
    id: row.id,
    productId: row.product_id,
    kind: row.kind as 'hero' | 'lifestyle' | 'ingredient' | 'packaging' | 'logo',
    url: row.url,
    thumbnailUrl: row.thumbnail_url || undefined,
    aspectRatio: row.aspect_ratio || undefined,
    focalPoint:
      row.focal_point_x !== null && row.focal_point_y !== null
        ? { x: row.focal_point_x ?? 0.5, y: row.focal_point_y ?? 0.5 }
        : undefined,
    isPrimary: row.is_primary ?? false,
    createdAt: new Date(row.created_at ?? Date.now()),
  };
}

/**
 * Fetch all assets for a specific product.
 * Currently assets are loaded with products, but this function is useful
 * for lazy-loading assets or refreshing asset lists independently.
 */
export async function fetchAssetsByProduct(productId: string): Promise<ProductAsset[]> {
  const { data, error } = await supabase
    .from('product_assets')
    .select('*')
    .eq('product_id', productId)
    .order('is_primary', { ascending: false });

  if (error) {
    console.error('Error fetching product assets:', error);
    throw new Error(`Failed to fetch product assets: ${error.message}`);
  }

  return data.map(mapRowToProductAsset);
}

export async function createProductAsset(
  asset: Omit<ProductAsset, 'id' | 'createdAt'>
): Promise<ProductAsset> {
  const insert: ProductAssetInsert = {
    product_id: asset.productId,
    kind: asset.kind,
    url: asset.url,
    thumbnail_url: asset.thumbnailUrl || null,
    aspect_ratio: asset.aspectRatio || '4:5',
    focal_point_x: asset.focalPoint?.x || 0.5,
    focal_point_y: asset.focalPoint?.y || 0.5,
    is_primary: asset.isPrimary,
  };

  const { data, error } = await supabase
    .from('product_assets')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating product asset:', error);
    throw new Error(`Failed to create product asset: ${error.message}`);
  }

  return mapRowToProductAsset(data);
}

export async function updateProductAsset(
  id: string,
  updates: Partial<ProductAsset>
): Promise<ProductAsset> {
  const updateData: Database['public']['Tables']['product_assets']['Update'] = {};

  if (updates.kind !== undefined) updateData.kind = updates.kind;
  if (updates.url !== undefined) updateData.url = updates.url;
  if (updates.thumbnailUrl !== undefined) updateData.thumbnail_url = updates.thumbnailUrl;
  if (updates.aspectRatio !== undefined) updateData.aspect_ratio = updates.aspectRatio;
  if (updates.focalPoint !== undefined) {
    updateData.focal_point_x = updates.focalPoint.x;
    updateData.focal_point_y = updates.focalPoint.y;
  }
  if (updates.isPrimary !== undefined) updateData.is_primary = updates.isPrimary;

  const { data, error } = await supabase
    .from('product_assets')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating product asset:', error);
    throw new Error(`Failed to update product asset: ${error.message}`);
  }

  return mapRowToProductAsset(data);
}

export async function deleteProductAsset(id: string): Promise<void> {
  const { error } = await supabase.from('product_assets').delete().eq('id', id);

  if (error) {
    console.error('Error deleting product asset:', error);
    throw new Error(`Failed to delete product asset: ${error.message}`);
  }
}

export async function uploadAssetToStorage(
  file: File,
  storeBrandSlug: string
): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${storeBrandSlug}/${fileName}`;

  const { data, error } = await supabase.storage
    .from('store-brand-assets')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading file:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('store-brand-assets').getPublicUrl(data.path);

  return publicUrl;
}
