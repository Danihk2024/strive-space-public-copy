// src/hooks/useEventsQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getUpcomingEvents,
  getMyEvents,
  rsvpToEvent,
  cancelRsvp,
} from '../lib/events/eventsHelpers';

export const eventsKeys = {
  all: ['events'] as const,
  upcoming: () => [...eventsKeys.all, 'upcoming'] as const,
  mine: (userId: string) => [...eventsKeys.all, 'mine', userId] as const,
};

export const useUpcomingEvents = () => {
  return useQuery({
    queryKey: eventsKeys.upcoming(),
    queryFn: async () => {
      const { data, error } = await getUpcomingEvents();
      if (error) throw new Error(error);
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });
};

export const useMyEvents = (userId?: string) => {
  return useQuery({
    queryKey: eventsKeys.mine(userId || ''),
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await getMyEvents(userId);
      if (error) throw new Error(error);
      return data;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });
};

export const useRsvpToEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, userId }: { eventId: number; userId: string }) => {
      const { error } = await rsvpToEvent(eventId, userId);
      if (error) throw new Error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.all });
    },
  });
};

export const useCancelRsvp = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, userId }: { eventId: number; userId: string }) => {
      const { error } = await cancelRsvp(eventId, userId);
      if (error) throw new Error(error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKeys.all });
    },
  });
};