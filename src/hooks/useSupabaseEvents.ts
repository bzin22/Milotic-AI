import { useEffect } from 'react';
import { useAtom } from 'jotai';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { nearbyEventsAtom } from '../store/atoms';
import type { NearbyEvent } from '../types/dashboard';
import {
  createNearbyEvent as createEventService,
  updateNearbyEvent as updateEventService,
  deleteNearbyEvent as deleteEventService,
  fetchEventsByLocation as fetchEventsByLocationService,
  fetchNearbyEvents,
} from '../services/supabase/nearbyEventsService';

const eventQueryKeys = {
  all: ['events'] as const,
};

export function useSupabaseEvents() {
  const [events, setEvents] = useAtom(nearbyEventsAtom);
  const queryClient = useQueryClient();

  const eventsQuery = useQuery({
    queryKey: eventQueryKeys.all,
    queryFn: fetchNearbyEvents,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (eventsQuery.data) {
      setEvents(eventsQuery.data);
    }
  }, [eventsQuery.data, setEvents]);

  const invalidateEvents = () => {
    queryClient.invalidateQueries({ queryKey: eventQueryKeys.all });
  };

  const createEventMutation = useMutation({
    mutationFn: (event: Omit<NearbyEvent, 'id'>) => createEventService(event),
    onSuccess: (newEvent, variables) => {
      queryClient.setQueryData<NearbyEvent[]>(eventQueryKeys.all, (old = []) => [newEvent, ...old]);
      toast.success(`${variables.title} added`);
      invalidateEvents();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to add event';
      toast.error(message);
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<NearbyEvent> }) =>
      updateEventService(id, updates),
    onSuccess: (updated) => {
      queryClient.setQueryData<NearbyEvent[]>(eventQueryKeys.all, (old = []) =>
        old.map((event) => (event.id === updated.id ? updated : event)),
      );
      toast.success('Event updated');
      invalidateEvents();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to update event';
      toast.error(message);
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id: string) => deleteEventService(id),
    onSuccess: (_data, id) => {
      const deleted = events.find((event) => event.id === id);
      queryClient.setQueryData<NearbyEvent[]>(eventQueryKeys.all, (old = []) =>
        old.filter((event) => event.id !== id),
      );
      toast.success(`${deleted?.title || 'Event'} deleted`);
      invalidateEvents();
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to delete event';
      toast.error(message);
    },
  });

  const addEvent = (event: Omit<NearbyEvent, 'id'>) => createEventMutation.mutateAsync(event);
  const updateEvent = (id: string, updates: Partial<NearbyEvent>) =>
    updateEventMutation.mutateAsync({ id, updates });
  const deleteEvent = (id: string) => deleteEventMutation.mutateAsync(id);

  const fetchEventsByLocation = async (
    lat: number,
    lng: number,
    radiusMiles: number = 5,
  ): Promise<void> => {
    try {
      const nearbyEvents = await fetchEventsByLocationService(lat, lng, radiusMiles);
      setEvents(nearbyEvents);
      queryClient.setQueryData(eventQueryKeys.all, nearbyEvents);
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
    eventsQuery,
    addEvent,
    updateEvent,
    deleteEvent,
    fetchEventsByLocation,
    getEventById,
    getUpcomingEvents,
  };
}
