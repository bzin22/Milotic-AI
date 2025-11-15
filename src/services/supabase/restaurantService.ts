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
  const { data, error } = await supabase
    .from('restaurants')
    .insert({
      name: restaurant.name,
      brand_name: restaurant.brandName,
      logo_url: restaurant.logoUrl,
      owner_id: restaurant.ownerId,
      is_active: restaurant.isActive,
      settings: restaurant.settings || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating restaurant:', error);
    throw new Error(`Failed to create restaurant: ${error.message}`);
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
