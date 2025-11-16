import { supabase } from '../../integrations/supabase/client';
import type { AdVariant, AdVariantStatus, TriggerConditions, PerformanceSummary } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type AdVariantRow = Database['public']['Tables']['ad_variants']['Row'];
type AdVariantInsert = Database['public']['Tables']['ad_variants']['Insert'];

function mapRowToAdVariant(row: AdVariantRow): AdVariant {
  const triggers = (row.triggers as TriggerConditions | null) || {}
  const performanceData = (row.performance as Partial<PerformanceSummary> | null) || undefined
  const performance: PerformanceSummary = {
    views: performanceData?.views ?? 0,
    scans: performanceData?.scans ?? 0,
    conversions: performanceData?.conversions ?? 0,
    dwellTime: performanceData?.dwellTime ?? 0,
    lastUpdated: performanceData?.lastUpdated ? new Date(performanceData.lastUpdated) : new Date(),
    trendPercent: performanceData?.trendPercent,
  }

  return {
    id: row.id,
    storeBrandId: row.store_brand_id,
    headline: row.headline,
    bodyText: row.body_text,
    cta: row.cta,
    productId: row.product_id,
    imageUrl: row.image_url,
    imageDescription: row.image_description,
    backgroundColor: row.background_color,
    fontColor: row.font_color,
    coverAssetId: row.cover_asset_id || undefined,
    triggers,
    rationale: row.rationale,
    status: row.status as AdVariantStatus,
    performance,
    priority: row.priority ?? 0,
    createdAt: new Date(row.created_at ?? Date.now()),
    scheduledFor: row.scheduled_for ? new Date(row.scheduled_for) : undefined,
  }
}

/**
 * Fetch all ad variants across all storeBrands.
 * @deprecated Use fetchAdVariantsByStoreBrand() instead for better scoping.
 * This function is kept for potential admin/reporting features.
 */
export async function fetchAdVariants(): Promise<AdVariant[]> {
  const { data, error } = await supabase
    .from('ad_variants')
    .select('*')
    .order('priority', { ascending: false });

  if (error) {
    console.error('Error fetching ad variants:', error);
    throw new Error(`Failed to fetch ad variants: ${error.message}`);
  }

  return data.map(mapRowToAdVariant);
}

export async function fetchAdVariantsByStoreBrand(storeBrandId: string): Promise<AdVariant[]> {
  const { data, error } = await supabase
    .from('ad_variants')
    .select('*')
    .eq('store_brand_id', storeBrandId)
    .order('priority', { ascending: false });

  if (error) {
    console.error('Error fetching ad variants:', error);
    throw new Error(`Failed to fetch ad variants: ${error.message}`);
  }

  return data.map(mapRowToAdVariant);
}

/**
 * Fetch all ad variants for a specific product.
 * Useful for product-level ad management and analytics.
 */
export async function fetchAdVariantsByProduct(productId: string): Promise<AdVariant[]> {
  const { data, error } = await supabase
    .from('ad_variants')
    .select('*')
    .eq('product_id', productId)
    .order('priority', { ascending: false });

  if (error) {
    console.error('Error fetching ad variants:', error);
    throw new Error(`Failed to fetch ad variants: ${error.message}`);
  }

  return data.map(mapRowToAdVariant);
}

export async function fetchAdVariantById(id: string): Promise<AdVariant | null> {
  const { data, error } = await supabase
    .from('ad_variants')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching ad variant:', error);
    throw new Error(`Failed to fetch ad variant: ${error.message}`);
  }

  return mapRowToAdVariant(data);
}

export async function createAdVariant(variant: Omit<AdVariant, 'id' | 'createdAt'>): Promise<AdVariant> {
  const insert: AdVariantInsert = {
    store_brand_id: variant.storeBrandId,
    product_id: variant.productId,
    headline: variant.headline,
    body_text: variant.bodyText,
    cta: variant.cta,
    image_url: variant.imageUrl,
    image_description: variant.imageDescription,
    background_color: variant.backgroundColor,
    font_color: variant.fontColor,
    cover_asset_id: variant.coverAssetId || null,
    triggers: variant.triggers as unknown as Database['public']['Tables']['ad_variants']['Insert']['triggers'],
    rationale: variant.rationale,
    status: variant.status,
    performance: variant.performance as unknown as Database['public']['Tables']['ad_variants']['Insert']['performance'],
    priority: variant.priority ?? 0,
    scheduled_for: variant.scheduledFor ? variant.scheduledFor.toISOString() : null,
  };

  const { data, error } = await supabase
    .from('ad_variants')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating ad variant:', error);
    throw new Error(`Failed to create ad variant: ${error.message}`);
  }

  return mapRowToAdVariant(data);
}

export async function updateAdVariant(id: string, updates: Partial<AdVariant>): Promise<AdVariant> {
  const updateData: Database['public']['Tables']['ad_variants']['Update'] = {};

  if (updates.headline !== undefined) updateData.headline = updates.headline;
  if (updates.bodyText !== undefined) updateData.body_text = updates.bodyText;
  if (updates.cta !== undefined) updateData.cta = updates.cta;
  if (updates.imageUrl !== undefined) updateData.image_url = updates.imageUrl;
  if (updates.imageDescription !== undefined) updateData.image_description = updates.imageDescription;
  if (updates.backgroundColor !== undefined) updateData.background_color = updates.backgroundColor;
  if (updates.fontColor !== undefined) updateData.font_color = updates.fontColor;
  if (updates.coverAssetId !== undefined) updateData.cover_asset_id = updates.coverAssetId;
  if (updates.triggers !== undefined) updateData.triggers = updates.triggers as unknown as Database['public']['Tables']['ad_variants']['Update']['triggers'];
  if (updates.rationale !== undefined) updateData.rationale = updates.rationale;
  if (updates.status !== undefined) updateData.status = updates.status;
  if (updates.performance !== undefined) updateData.performance = updates.performance as unknown as Database['public']['Tables']['ad_variants']['Update']['performance'];
  if (updates.priority !== undefined) updateData.priority = updates.priority;
  if (updates.scheduledFor !== undefined) {
    updateData.scheduled_for = updates.scheduledFor ? updates.scheduledFor.toISOString() : null
  }

  const { data, error } = await supabase
    .from('ad_variants')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating ad variant:', error);
    throw new Error(`Failed to update ad variant: ${error.message}`);
  }

  return mapRowToAdVariant(data);
}

export async function updateAdVariantStatus(id: string, status: AdVariantStatus): Promise<AdVariant> {
  return updateAdVariant(id, { status });
}

export async function deleteAdVariant(id: string): Promise<void> {
  const { error } = await supabase.from('ad_variants').delete().eq('id', id);

  if (error) {
    console.error('Error deleting ad variant:', error);
    throw new Error(`Failed to delete ad variant: ${error.message}`);
  }
}
