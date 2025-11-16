import { supabase } from '../../integrations/supabase/client';
import type { StoreBrand } from '../../types/dashboard';

/**
 * Update storeBrand settings (theme, fonts, etc.)
 */
export async function updateStoreBrandSettings(
  storeBrandId: string,
  settings: Partial<StoreBrand['settings']>
): Promise<StoreBrand> {
  // Fetch current storeBrand to merge settings
  const { data: currentStoreBrand, error: fetchError } = await supabase
    .from('store_brands')
    .select('*')
    .eq('id', storeBrandId)
    .single();

  if (fetchError) {
    console.error('Error fetching storeBrand:', fetchError);
    throw new Error(`Failed to fetch storeBrand: ${fetchError.message}`);
  }

  // Merge new settings with existing settings
  const currentSettings = currentStoreBrand.settings as StoreBrand['settings'] | null;
  const mergedSettings = {
    ...(currentSettings || {}),
    ...settings,
  };

  const { data, error } = await supabase
    .from('store_brands')
    .update({ settings: mergedSettings })
    .eq('id', storeBrandId)
    .select()
    .single();

  if (error) {
    console.error('Error updating storeBrand settings:', error);
    throw new Error(`Failed to update storeBrand settings: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as StoreBrand['settings']) || undefined,
  };
}

/**
 * Fetch storeBrand settings
 */
export async function fetchStoreBrandSettings(storeBrandId: string): Promise<StoreBrand['settings']> {
  const { data, error } = await supabase
    .from('store_brands')
    .select('settings')
    .eq('id', storeBrandId)
    .single();

  if (error) {
    console.error('Error fetching storeBrand settings:', error);
    throw new Error(`Failed to fetch storeBrand settings: ${error.message}`);
  }

  return (data.settings as StoreBrand['settings']) || undefined;
}

/**
 * Fetch all storeBrands
 */
export async function fetchStoreBrands(): Promise<StoreBrand[]> {
  const { data, error } = await supabase
    .from('store_brands')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching storeBrands:', error);
    throw new Error(`Failed to fetch storeBrands: ${error.message}`);
  }

  return (data || []).map((storeBrand) => ({
    id: storeBrand.id,
    name: storeBrand.name,
    brandName: storeBrand.brand_name,
    logoUrl: storeBrand.logo_url || '',
    ownerId: storeBrand.owner_id || '',
    isActive: storeBrand.is_active ?? true,
    createdAt: new Date(storeBrand.created_at || Date.now()),
    settings: (storeBrand.settings as StoreBrand['settings']) || undefined,
  }));
}

/**
 * Fetch full storeBrand details by ID
 */
export async function fetchStoreBrandById(storeBrandId: string): Promise<StoreBrand | null> {
  const { data, error } = await supabase
    .from('store_brands')
    .select('*')
    .eq('id', storeBrandId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching storeBrand:', error);
    throw new Error(`Failed to fetch storeBrand: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as StoreBrand['settings']) || undefined,
  };
}

/**
 * Fetch full storeBrand details (alias for fetchStoreBrandById)
 */
export async function fetchStoreBrand(storeBrandId: string): Promise<StoreBrand> {
  const storeBrand = await fetchStoreBrandById(storeBrandId);
  if (!storeBrand) {
    throw new Error(`StoreBrand with ID ${storeBrandId} not found`);
  }
  return storeBrand;
}

/**
 * Create a new storeBrand
 */
export async function createStoreBrand(
  storeBrand: Omit<StoreBrand, 'id' | 'createdAt'>
): Promise<StoreBrand> {
  console.log('🔍 [createStoreBrand] Starting storeBrand creation');
  
  // Log current auth state
  const { data: { user: authUser } } = await supabase.auth.getUser();
  console.log('🔍 [createStoreBrand] Auth user:', {
    id: authUser?.id,
    email: authUser?.email,
    role: authUser?.role,
  });
  
  // Check user profile in database
  if (authUser?.id) {
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, role, store_brand_id')
      .eq('id', authUser.id)
      .single();
    
    console.log('🔍 [createStoreBrand] User profile from DB:', userProfile);
    if (profileError) {
      console.error('🔍 [createStoreBrand] Profile fetch error:', profileError);
    }
    
    // Test get_user_role() function
    const { data: roleResult, error: roleError } = await supabase
      .rpc('get_user_role' as never);
    
    console.log('🔍 [createStoreBrand] get_user_role() result:', roleResult);
    if (roleError) {
      console.error('🔍 [createStoreBrand] get_user_role() error:', roleError);
    }
  }
  
  const insertData = {
    name: storeBrand.name,
    brand_name: storeBrand.brandName,
    logo_url: storeBrand.logoUrl,
    owner_id: storeBrand.ownerId,
    is_active: storeBrand.isActive,
    settings: storeBrand.settings || null,
  };
  
  console.log('🔍 [createStoreBrand] Insert data:', insertData);
  
  const { data, error } = await supabase
    .from('store_brands')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('❌ [createStoreBrand] Error creating storeBrand:', error);
    console.error('❌ [createStoreBrand] Error code:', error.code);
    console.error('❌ [createStoreBrand] Error details:', error.details);
    console.error('❌ [createStoreBrand] Error hint:', error.hint);
    console.error('❌ [createStoreBrand] Full error:', JSON.stringify(error, null, 2));
    
    if (error.code === '42501') {
      console.error('❌ [createStoreBrand] RLS POLICY VIOLATION DETECTED');
      console.error('   → This means the INSERT policy on storeBrands table is blocking the operation');
      console.error('   → Required: auth.uid() IS NOT NULL AND get_user_role() IN (\'store-brand-admin\', \'super-admin\')');
      console.error('   → Check if get_user_role() is returning the correct role for this user');
    }
    
    throw new Error(`Failed to create storeBrand: ${error.message}`);
  }

  console.log('✅ [createStoreBrand] StoreBrand created successfully:', {
    id: data.id,
    name: data.name,
    brand_name: data.brand_name,
  });

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as StoreBrand['settings']) || undefined,
  };
}

/**
 * Update a storeBrand
 */
export async function updateStoreBrand(
  storeBrandId: string,
  updates: Partial<Omit<StoreBrand, 'id' | 'createdAt'>>
): Promise<StoreBrand> {
  const updateData: Record<string, unknown> = {};
  
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.brandName !== undefined) updateData.brand_name = updates.brandName;
  if (updates.logoUrl !== undefined) updateData.logo_url = updates.logoUrl;
  if (updates.ownerId !== undefined) updateData.owner_id = updates.ownerId;
  if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
  if (updates.settings !== undefined) updateData.settings = updates.settings;

  const { data, error } = await supabase
    .from('store_brands')
    .update(updateData)
    .eq('id', storeBrandId)
    .select()
    .single();

  if (error) {
    console.error('Error updating storeBrand:', error);
    throw new Error(`Failed to update storeBrand: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as StoreBrand['settings']) || undefined,
  };
}

/**
 * Delete a storeBrand
 */
export async function deleteStoreBrand(storeBrandId: string): Promise<void> {
  const { error } = await supabase
    .from('store_brands')
    .delete()
    .eq('id', storeBrandId);

  if (error) {
    console.error('Error deleting storeBrand:', error);
    throw new Error(`Failed to delete storeBrand: ${error.message}`);
  }
}
