import { supabase } from '../../integrations/supabase/client';
import type { NearbyEvent, EventType } from '../../types/dashboard';
import type { Database } from '../../integrations/supabase/types';

type NearbyEventRow = Database['public']['Tables']['nearby_events']['Row'];
type NearbyEventInsert = Database['public']['Tables']['nearby_events']['Insert'];

function mapRowToNearbyEvent(row: NearbyEventRow): NearbyEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description || undefined,
    type: row.event_type as EventType,
    venue: row.venue,
    startsAt: new Date(row.starts_at ?? Date.now()),
    endsAt: row.ends_at ? new Date(row.ends_at) : undefined,
    location: {
      lat: row.latitude ?? 0,
      lng: row.longitude ?? 0,
    },
    distanceMiles: row.distance_miles || undefined,
    source: row.source as 'manual' | 'ticketmaster' | 'eventbrite' | 'other',
  };
}

export async function fetchNearbyEvents(): Promise<NearbyEvent[]> {
  const now = new Date().toISOString();
  
  const { data, error } = await supabase
    .from('nearby_events')
    .select('*')
    .gte('starts_at', now)
    .order('starts_at');

  if (error) {
    console.error('Error fetching nearby events:', error);
    throw new Error(`Failed to fetch nearby events: ${error.message}`);
  }

  return data.map(mapRowToNearbyEvent);
}

export async function fetchEventsByLocation(
  lat: number,
  lng: number,
  radiusMiles: number = 5
): Promise<NearbyEvent[]> {
  const now = new Date().toISOString();
  
  const { data, error } = await supabase
    .from('nearby_events')
    .select('*')
    .gte('starts_at', now)
    .order('starts_at');

  if (error) {
    console.error('Error fetching nearby events:', error);
    throw new Error(`Failed to fetch nearby events: ${error.message}`);
  }

  const eventsWithDistance = data.map((event) => {
    const distance = calculateDistance(lat, lng, event.latitude, event.longitude);
    return {
      ...event,
      distance_miles: distance,
    };
  });

  const filtered = eventsWithDistance
    .filter((event) => (event.distance_miles || 0) <= radiusMiles)
    .sort((a, b) => (a.distance_miles || 0) - (b.distance_miles || 0));

  return filtered.map(mapRowToNearbyEvent);
}

export async function fetchEventById(id: string): Promise<NearbyEvent | null> {
  const { data, error } = await supabase
    .from('nearby_events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null;
    }
    console.error('Error fetching nearby event:', error);
    throw new Error(`Failed to fetch nearby event: ${error.message}`);
  }

  return mapRowToNearbyEvent(data);
}

export async function createNearbyEvent(event: Omit<NearbyEvent, 'id'>): Promise<NearbyEvent> {
  const insert: NearbyEventInsert = {
    title: event.title,
    description: event.description || null,
    event_type: event.type,
    venue: event.venue,
    starts_at: event.startsAt.toISOString(),
    ends_at: event.endsAt?.toISOString() || null,
    latitude: event.location.lat,
    longitude: event.location.lng,
    distance_miles: event.distanceMiles || null,
    source: event.source || 'manual',
  };

  const { data, error } = await supabase
    .from('nearby_events')
    .insert(insert)
    .select()
    .single();

  if (error) {
    console.error('Error creating nearby event:', error);
    throw new Error(`Failed to create nearby event: ${error.message}`);
  }

  return mapRowToNearbyEvent(data);
}

export async function updateNearbyEvent(id: string, updates: Partial<NearbyEvent>): Promise<NearbyEvent> {
  const updateData: Database['public']['Tables']['nearby_events']['Update'] = {};

  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.type !== undefined) updateData.event_type = updates.type;
  if (updates.venue !== undefined) updateData.venue = updates.venue;
  if (updates.startsAt !== undefined) updateData.starts_at = updates.startsAt.toISOString();
  if (updates.endsAt !== undefined) updateData.ends_at = updates.endsAt?.toISOString() || null;
  if (updates.location !== undefined) {
    updateData.latitude = updates.location.lat;
    updateData.longitude = updates.location.lng;
  }
  if (updates.distanceMiles !== undefined) updateData.distance_miles = updates.distanceMiles;
  if (updates.source !== undefined) updateData.source = updates.source;

  const { data, error } = await supabase
    .from('nearby_events')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating nearby event:', error);
    throw new Error(`Failed to update nearby event: ${error.message}`);
  }

  return mapRowToNearbyEvent(data);
}

export async function deleteNearbyEvent(id: string): Promise<void> {
  const { error } = await supabase.from('nearby_events').delete().eq('id', id);

  if (error) {
    console.error('Error deleting nearby event:', error);
    throw new Error(`Failed to delete nearby event: ${error.message}`);
  }
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 3959;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
