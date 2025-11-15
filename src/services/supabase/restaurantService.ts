import { supabase } from '../../integrations/supabase/client';
import type { Restaurant } from '../../types/dashboard';

/**
 * Update restaurant settings (theme, fonts, etc.)
 */
export async function updateRestaurantSettings(
  restaurantId: string,
  settings: Partial<Restaurant['settings']>
): Promise<Restaurant> {
  // Fetch current restaurant to merge settings
  const { data: currentRestaurant, error: fetchError } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', restaurantId)
    .single();

  if (fetchError) {
    console.error('Error fetching restaurant:', fetchError);
    throw new Error(`Failed to fetch restaurant: ${fetchError.message}`);
  }

  // Merge new settings with existing settings
  const currentSettings = currentRestaurant.settings as Restaurant['settings'] | null;
  const mergedSettings = {
    ...(currentSettings || {}),
    ...settings,
  };

  const { data, error } = await supabase
    .from('restaurants')
    .update({ settings: mergedSettings })
    .eq('id', restaurantId)
    .select()
    .single();

  if (error) {
    console.error('Error updating restaurant settings:', error);
    throw new Error(`Failed to update restaurant settings: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as Restaurant['settings']) || undefined,
  };
}

/**
 * Fetch restaurant settings
 */
export async function fetchRestaurantSettings(restaurantId: string): Promise<Restaurant['settings']> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('settings')
    .eq('id', restaurantId)
    .single();

  if (error) {
    console.error('Error fetching restaurant settings:', error);
    throw new Error(`Failed to fetch restaurant settings: ${error.message}`);
  }

  return (data.settings as Restaurant['settings']) || undefined;
}

/**
 * Fetch all restaurants
 */
export async function fetchRestaurants(): Promise<Restaurant[]> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching restaurants:', error);
    throw new Error(`Failed to fetch restaurants: ${error.message}`);
  }

  return (data || []).map((restaurant) => ({
    id: restaurant.id,
    name: restaurant.name,
    brandName: restaurant.brand_name,
    logoUrl: restaurant.logo_url || '',
    ownerId: restaurant.owner_id || '',
    isActive: restaurant.is_active ?? true,
    createdAt: new Date(restaurant.created_at || Date.now()),
    settings: (restaurant.settings as Restaurant['settings']) || undefined,
  }));
}

/**
 * Fetch full restaurant details by ID
 */
export async function fetchRestaurantById(restaurantId: string): Promise<Restaurant | null> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', restaurantId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching restaurant:', error);
    throw new Error(`Failed to fetch restaurant: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as Restaurant['settings']) || undefined,
  };
}

/**
 * Fetch full restaurant details (alias for fetchRestaurantById)
 */
export async function fetchRestaurant(restaurantId: string): Promise<Restaurant> {
  const restaurant = await fetchRestaurantById(restaurantId);
  if (!restaurant) {
    throw new Error(`Restaurant with ID ${restaurantId} not found`);
  }
  return restaurant;
}

/**
 * Create a new restaurant
 */
export async function createRestaurant(
  restaurant: Omit<Restaurant, 'id' | 'createdAt'>
): Promise<Restaurant> {
  console.log('🔍 [createRestaurant] Starting restaurant creation');
  
  // Log current auth state
  const { data: { user: authUser } } = await supabase.auth.getUser();
  console.log('🔍 [createRestaurant] Auth user:', {
    id: authUser?.id,
    email: authUser?.email,
    role: authUser?.role,
  });
  
  // Check user profile in database
  if (authUser?.id) {
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('id, email, role, restaurant_id')
      .eq('id', authUser.id)
      .single();
    
    console.log('🔍 [createRestaurant] User profile from DB:', userProfile);
    if (profileError) {
      console.error('🔍 [createRestaurant] Profile fetch error:', profileError);
    }
    
    // Test get_user_role() function
    const { data: roleResult, error: roleError } = await supabase
      .rpc('get_user_role');
    
    console.log('🔍 [createRestaurant] get_user_role() result:', roleResult);
    if (roleError) {
      console.error('🔍 [createRestaurant] get_user_role() error:', roleError);
    }
  }
  
  const insertData = {
    name: restaurant.name,
    brand_name: restaurant.brandName,
    logo_url: restaurant.logoUrl,
    owner_id: restaurant.ownerId,
    is_active: restaurant.isActive,
    settings: restaurant.settings || null,
  };
  
  console.log('🔍 [createRestaurant] Insert data:', insertData);
  
  const { data, error } = await supabase
    .from('restaurants')
    .insert(insertData)
    .select()
    .single();

  if (error) {
    console.error('❌ [createRestaurant] Error creating restaurant:', error);
    console.error('❌ [createRestaurant] Error code:', error.code);
    console.error('❌ [createRestaurant] Error details:', error.details);
    console.error('❌ [createRestaurant] Error hint:', error.hint);
    console.error('❌ [createRestaurant] Full error:', JSON.stringify(error, null, 2));
    
    if (error.code === '42501') {
      console.error('❌ [createRestaurant] RLS POLICY VIOLATION DETECTED');
      console.error('   → This means the INSERT policy on restaurants table is blocking the operation');
      console.error('   → Required: auth.uid() IS NOT NULL AND get_user_role() IN (\'restaurant-admin\', \'super-admin\')');
      console.error('   → Check if get_user_role() is returning the correct role for this user');
    }
    
    throw new Error(`Failed to create restaurant: ${error.message}`);
  }

  console.log('✅ [createRestaurant] Restaurant created successfully:', {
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
    settings: (data.settings as Restaurant['settings']) || undefined,
  };
}

/**
 * Update a restaurant
 */
export async function updateRestaurant(
  restaurantId: string,
  updates: Partial<Omit<Restaurant, 'id' | 'createdAt'>>
): Promise<Restaurant> {
  const updateData: Record<string, unknown> = {};
  
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.brandName !== undefined) updateData.brand_name = updates.brandName;
  if (updates.logoUrl !== undefined) updateData.logo_url = updates.logoUrl;
  if (updates.ownerId !== undefined) updateData.owner_id = updates.ownerId;
  if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
  if (updates.settings !== undefined) updateData.settings = updates.settings;

  const { data, error } = await supabase
    .from('restaurants')
    .update(updateData)
    .eq('id', restaurantId)
    .select()
    .single();

  if (error) {
    console.error('Error updating restaurant:', error);
    throw new Error(`Failed to update restaurant: ${error.message}`);
  }

  return {
    id: data.id,
    name: data.name,
    brandName: data.brand_name,
    logoUrl: data.logo_url || '',
    ownerId: data.owner_id || '',
    isActive: data.is_active ?? true,
    createdAt: new Date(data.created_at || Date.now()),
    settings: (data.settings as Restaurant['settings']) || undefined,
  };
}

/**
 * Delete a restaurant
 */
export async function deleteRestaurant(restaurantId: string): Promise<void> {
  const { error } = await supabase
    .from('restaurants')
    .delete()
    .eq('id', restaurantId);

  if (error) {
    console.error('Error deleting restaurant:', error);
    throw new Error(`Failed to delete restaurant: ${error.message}`);
  }
}
