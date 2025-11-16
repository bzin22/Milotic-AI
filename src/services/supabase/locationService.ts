import { supabase } from '../../integrations/supabase/client';
import type { Location } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type LocationRow = Database['public']['Tables']['locations']['Row'];
type LocationInsert = Database['public']['Tables']['locations']['Insert'];

function mapRowToLocation(row: LocationRow): Location {
  return {
    id: row.id,
    storeBrandId: row.store_brand_id,
    name: row.name,
    address: row.address,
    coordinates: {
      lat: row.latitude ?? 0,
      lng: row.longitude ?? 0,
    },
    displayId: row.display_id,
    isActive: row.is_active ?? false,
    createdAt: new Date(row.created_at ?? Date.now()),
  };
}

export async function fetchLocations(): Promise<Location[]> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) {
    console.error('Error fetching locations:', error);
    throw new Error(`Failed to fetch locations: ${error.message}`);
  }

  return data.map(mapRowToLocation);
}

export async function fetchLocationsByStoreBrand(storeBrandId: string): Promise<Location[]> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('store_brand_id', storeBrandId)
    .eq('is_active', true)
    .order('name');

  if (error) {
    console.error('Error fetching locations:', error);
    throw new Error(`Failed to fetch locations: ${error.message}`);
  }

  return data.map(mapRowToLocation);
}

export async function fetchLocationById(id: string): Promise<Location | null> {
  const { data, error } = await supabase
    .from('locations')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching location:', error);
    throw new Error(`Failed to fetch location: ${error.message}`);
  }

  return mapRowToLocation(data);
}

export async function createLocation(
  location: Omit<Location, 'id' | 'createdAt'>
): Promise<Location> {
  const insert: LocationInsert = {
    store_brand_id: location.storeBrandId,
    name: location.name,
    address: location.address,
    latitude: location.coordinates.lat,
    longitude: location.coordinates.lng,
    display_id: location.displayId,
    is_active: location.isActive,
  };

  const { data, error } = await supabase
    .from('locations')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating location:', error);
    throw new Error(`Failed to create location: ${error.message}`);
  }

  return mapRowToLocation(data);
}

export async function updateLocation(id: string, updates: Partial<Location>): Promise<Location> {
  const updateData: Database['public']['Tables']['locations']['Update'] = {};

  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.address !== undefined) updateData.address = updates.address;
  if (updates.coordinates !== undefined) {
    updateData.latitude = updates.coordinates.lat;
    updateData.longitude = updates.coordinates.lng;
  }
  if (updates.displayId !== undefined) updateData.display_id = updates.displayId;
  if (updates.isActive !== undefined) updateData.is_active = updates.isActive;

  const { data, error } = await supabase
    .from('locations')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating location:', error);
    throw new Error(`Failed to update location: ${error.message}`);
  }

  return mapRowToLocation(data);
}

export async function deleteLocation(id: string): Promise<void> {
  const { error } = await supabase.from('locations').delete().eq('id', id);

  if (error) {
    console.error('Error deleting location:', error);
    throw new Error(`Failed to delete location: ${error.message}`);
  }
}
