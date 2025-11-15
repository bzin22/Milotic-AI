import { useAtom } from 'jotai';
import { nearbyEventsAtom } from '../store/atoms';
import type { NearbyEvent } from '../types/dashboard';
import { toast } from 'sonner';
import {
  createNearbyEvent as createEventService,
  updateNearbyEvent as updateEventService,
  deleteNearbyEvent as deleteEventService,
  fetchEventsByLocation as fetchEventsByLocationService,
} from '../services/supabase/nearbyEventsService';

export function useSupabaseEvents() {
  const [events, setEvents] = useAtom(nearbyEventsAtom);

  const addEvent = async (event: Omit<NearbyEvent, 'id'>): Promise<NearbyEvent> => {
    try {
      const newEvent = await createEventService(event);
      setEvents((prev) => [newEvent, ...prev]);
      toast.success(`${event.title} added`);
      return newEvent;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add event';
      toast.error(message);
      throw error;
    }
  };

  const updateEvent = async (id: string, updates: Partial<NearbyEvent>): Promise<void> => {
    try {
      const updated = await updateEventService(id, updates);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
      toast.success('Event updated');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update event';
      toast.error(message);
      throw error;
    }
  };

  const deleteEvent = async (id: string): Promise<void> => {
    const event = events.find((e) => e.id === id);
    try {
      await deleteEventService(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      toast.success(`${event?.title || 'Event'} deleted`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete event';
      toast.error(message);
      throw error;
    }
  };

  const fetchEventsByLocation = async (
    lat: number,
    lng: number,
    radiusMiles: number = 5
  ): Promise<void> => {
    try {
      const nearbyEvents = await fetchEventsByLocationService(lat, lng, radiusMiles);
      setEvents(nearbyEvents);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch nearby events';
      toast.error(message);
      throw error;
    }
  };

  const getEventById = (id: string): NearbyEvent | undefined => {
    return events.find((e) => e.id === id);
  };

  const getUpcomingEvents = (): NearbyEvent[] => {
    const now = new Date();
    return events
      .filter((e) => e.startsAt > now)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  };

  return {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    fetchEventsByLocation,
    getEventById,
    getUpcomingEvents,
  };
}

