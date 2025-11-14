import { supabase } from '../../integrations/supabase/client';
import type { Restaurant } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type RestaurantRow = Database['public']['Tables']['restaurants']['Row'];
type RestaurantInsert = Database['public']['Tables']['restaurants']['Insert'];

function mapRowToRestaurant(row: RestaurantRow): Restaurant {
  return {
    id: row.id,
    name: row.name,
    brandName: row.brand_name,
    logoUrl: row.logo_url || '',
    ownerId: row.owner_id || '',
    isActive: row.is_active,
    createdAt: new Date(row.created_at),
    settings: (row.settings as { primaryColor?: string; timezone?: string; currency?: string }) || {
      primaryColor: '#0066cc',
      timezone: 'America/New_York',
      currency: 'USD',
    },
  };
}

export async function fetchRestaurants(): Promise<Restaurant[]> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('is_active', true)
    .order('brand_name');

  if (error) {
    console.error('Error fetching restaurants:', error);
    throw new Error(`Failed to fetch restaurants: ${error.message}`);
  }

  return data.map(mapRowToRestaurant);
}

export async function fetchRestaurantById(id: string): Promise<Restaurant | null> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching restaurant:', error);
    throw new Error(`Failed to fetch restaurant: ${error.message}`);
  }

  return mapRowToRestaurant(data);
}

export async function createRestaurant(
  restaurant: Omit<Restaurant, 'id' | 'createdAt'>
): Promise<Restaurant> {
  const insert: RestaurantInsert = {
    name: restaurant.name,
    brand_name: restaurant.brandName,
    logo_url: restaurant.logoUrl || null,
    owner_id: restaurant.ownerId || null,
    is_active: restaurant.isActive,
    settings: restaurant.settings || {},
  };

  const { data, error } = await supabase
    .from('restaurants')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating restaurant:', error);
    throw new Error(`Failed to create restaurant: ${error.message}`);
  }

  return mapRowToRestaurant(data);
}

export async function updateRestaurant(
  id: string,
  updates: Partial<Restaurant>
): Promise<Restaurant> {
  const updateData: Database['public']['Tables']['restaurants']['Update'] = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.brandName !== undefined) updateData.brand_name = updates.brandName;
  if (updates.logoUrl !== undefined) updateData.logo_url = updates.logoUrl;
  if (updates.ownerId !== undefined) updateData.owner_id = updates.ownerId;
  if (updates.isActive !== undefined) updateData.is_active = updates.isActive;
  if (updates.settings !== undefined) updateData.settings = updates.settings;

  const { data, error } = await supabase
    .from('restaurants')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating restaurant:', error);
    throw new Error(`Failed to update restaurant: ${error.message}`);
  }

  return mapRowToRestaurant(data);
}

export async function deleteRestaurant(id: string): Promise<void> {
  const { error } = await supabase.from('restaurants').delete().eq('id', id);

  if (error) {
    console.error('Error deleting restaurant:', error);
    throw new Error(`Failed to delete restaurant: ${error.message}`);
  }
}

