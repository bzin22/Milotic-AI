import { supabase } from '../../integrations/supabase/client';
import type { StyleReference } from '../../types/dashboard';

/**
 * Upload a style reference image to Supabase Storage
 */
export async function uploadStyleReferenceToStorage(
  file: File,
  storeBrandSlug: string
): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
  const filePath = `${storeBrandSlug}/style-references/${fileName}`;

  const { data, error } = await supabase.storage
    .from('store-brand-assets')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading style reference:', error);
    throw new Error(`Failed to upload style reference: ${error.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('store-brand-assets').getPublicUrl(data.path);

  return publicUrl;
}

/**
 * Create a style reference record in the database
 */
export async function createStyleReference(
  data: Omit<StyleReference, 'id' | 'createdAt'>
): Promise<StyleReference> {
  const { data: styleRef, error } = await supabase
    .from('style_references')
    .insert({
      store_brand_id: data.storeBrandId,
      name: data.name,
      description: data.description,
      image_url: data.imageUrl,
      thumbnail_url: data.thumbnailUrl,
      tags: data.tags,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating style reference:', error);
    throw new Error(`Failed to create style reference: ${error.message}`);
  }

  return {
    id: styleRef.id,
    storeBrandId: styleRef.store_brand_id,
    name: styleRef.name,
    description: styleRef.description || undefined,
    imageUrl: styleRef.image_url,
    thumbnailUrl: styleRef.thumbnail_url || undefined,
    tags: styleRef.tags || [],
    createdAt: new Date(styleRef.created_at || new Date()),
  };
}

/**
 * Fetch all style references for a storeBrand
 */
export async function fetchStyleReferences(storeBrandId: string): Promise<StyleReference[]> {
  const { data, error } = await supabase
    .from('style_references')
    .select('*')
    .eq('store_brand_id', storeBrandId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching style references:', error);
    throw new Error(`Failed to fetch style references: ${error.message}`);
  }

  return (data || []).map((ref) => ({
    id: ref.id,
    storeBrandId: ref.store_brand_id,
    name: ref.name,
    description: ref.description || undefined,
    imageUrl: ref.image_url,
    thumbnailUrl: ref.thumbnail_url || undefined,
    tags: ref.tags || [],
    createdAt: new Date(ref.created_at || new Date()),
  }));
}

/**
 * Update a style reference
 */
export async function updateStyleReference(
  id: string,
  updates: Partial<Omit<StyleReference, 'id' | 'createdAt' | 'storeBrandId'>>
): Promise<StyleReference> {
  const updateData: Record<string, unknown> = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.imageUrl !== undefined) updateData.image_url = updates.imageUrl;
  if (updates.thumbnailUrl !== undefined) updateData.thumbnail_url = updates.thumbnailUrl;
  if (updates.tags !== undefined) updateData.tags = updates.tags;

  const { data, error } = await supabase
    .from('style_references')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating style reference:', error);
    throw new Error(`Failed to update style reference: ${error.message}`);
  }

  return {
    id: data.id,
    storeBrandId: data.store_brand_id,
    name: data.name,
    description: data.description || undefined,
    imageUrl: data.image_url,
    thumbnailUrl: data.thumbnail_url || undefined,
    tags: data.tags || [],
    createdAt: new Date(data.created_at || new Date()),
  };
}

/**
 * Delete a style reference
 */
export async function deleteStyleReference(id: string): Promise<void> {
  const { error } = await supabase.from('style_references').delete().eq('id', id);

  if (error) {
    console.error('Error deleting style reference:', error);
    throw new Error(`Failed to delete style reference: ${error.message}`);
  }
}




