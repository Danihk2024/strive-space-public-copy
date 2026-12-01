// src/lib/eventsHelpers.ts
import { supabase } from '../supabaseClient';

// TODO: replace with the actual name of the view you have (events + viewer_id,
// is_eligible, current_participants, is_registered columns).
const EVENTS_VIEW = 'eligible_events';

// ===== TYPES =====
// event_type, challenge_type, target_unit, audience_gender, audience_age are
// Postgres enums (USER-DEFINED) — typed as `string` here since the exact values
// weren't confirmed. Swap in real literal unions once you check them, e.g.:

export interface EventRecord {
  id: number;
  organizer_id: string | null;
  title: string;
  description: string | null;
  event_type: 'competition' | 'challenge' | 'workout' | 'meetup' | 'lottery';
  location: string | null;
  is_virtual: boolean;
  start_date: string;
  end_date: string | null;
  max_participants: number | null;
  image_path: string | null;
  registration_required: boolean;
  is_public: boolean;
  entry_fee: number;
  entry_currency: string;
  has_prize: boolean;
  prize_description: string | null;
  prize_value: number | null;
  created_at: string;
  updated_at: string;
  target_gender: 'any' | 'male' | 'female';
  target_age: 'any' | 'teen' | 'young_adult' | 'adult' | 'senior';
}

export interface EventWithMeta extends EventRecord {
  viewer_id: string | null;
  is_eligible: boolean | null;
  current_participants: number;
  is_registered: boolean | null;
}

export interface EventChallenge {
  id: number;
  event_id: number | null;
  challenge_type: 'total_volume' | ' max_reps' | 'time_based' | 'streak';
  exercise_id: number | null;
  target_value: number | null;
  target_unit: 'kg' | 'lbs'| 'reps' | 'sets' | 'minutes' | 'days';
  created_at: string;
}

export interface EventParticipant {
  id: number;
  event_id: number | null;
  user_id: string | null;
  status: string;
  registered_at: string;
}

export interface ChallengeProgress {
  available: boolean;
  currentValue?: number;
  targetValue?: number;
  percent?: number;
}

export interface EventWithChallenge extends EventWithMeta {
  challenge: EventChallenge | null;
  progress: ChallengeProgress | null;
}

// ===== HOST DISPLAY (placeholder for a real `is_official` column) =====
// No official/community flag exists yet. Until one does, an event with no
// organizer_id is treated as platform-hosted; one with an organizer_id is
// community-hosted. Replace with `event.is_official` once that column exists —
// it's a cleaner signal than inferring it from a nullable FK.
export function getHostLabel(
  event: Pick<EventRecord, 'organizer_id'>
): 'official' | 'community' {
  return event.organizer_id ? 'official' : 'official';
}

// ===== FETCHING EVENTS =====

export async function getUpcomingEvents(
  limit: number = 30
): Promise<{ data: EventWithChallenge[]; error: string | null }> {
  try {
    const { data: events, error } = await supabase
      .from(EVENTS_VIEW)
      .select('*')
      .eq('is_public', true)
      .gte('start_date', new Date().toISOString())
      .order('start_date', { ascending: true })
      .limit(limit);

    if (error) throw error;

    const merged = await attachChallenges((events || []) as EventWithMeta[]);
    return { data: merged, error: null };
  } catch (err) {
    console.error('Error fetching upcoming events:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch events',
    };
  }
}

export async function getMyEvents(
  userId: string
): Promise<{ data: EventWithChallenge[]; error: string | null }> {
  try {
    const { data: events, error } = await supabase
      .from(EVENTS_VIEW)
      .select('*')
      .or(`is_registered.eq.true,organizer_id.eq.${userId}`)
      .order('start_date', { ascending: true });

    if (error) throw error;

    const merged = await attachChallenges((events || []) as EventWithMeta[]);
    return { data: merged, error: null };
  } catch (err) {
    console.error('Error fetching your events:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch your events',
    };
  }
}

// Attaches the matching event_challenges row (if any) — an event *is* a
// challenge when a row in event_challenges points back at it.
async function attachChallenges(
  events: EventWithMeta[]
): Promise<EventWithChallenge[]> {
  if (events.length === 0) return [];

  const eventIds = events.map((e) => e.id);
  const { data: challenges, error } = await supabase
    .from('event_challenges')
    .select('*')
    .in('event_id', eventIds);

  if (error) {
    console.error('Error fetching event challenges:', error);
  }

  const challengeByEvent = new Map<number, EventChallenge>();
  ((challenges || []) as EventChallenge[]).forEach((c) => {
    if (c.event_id !== null) challengeByEvent.set(c.event_id, c);
  });

  return events.map((event) => {
    const challenge = challengeByEvent.get(event.id) ?? null;
    return {
      ...event,
      challenge,
      progress: challenge ? { available: false } : null,
    };
  });
}

// ===== PROGRESS — placeholder, no tracking source yet =====
// Real version will sum the user's completed sets for `challenge.exercise_id`
// between event.start_date and event.end_date, the same way prHelpers.ts and
// weightHelpers.ts compute volume/streaks today. Until that's built, every
// challenge reports `available: false` so the UI shows an honest empty state
// instead of a fabricated percentage.

// ===== LEADERBOARD — placeholder, no ranking source yet =====
// Real version will rank event_participants by computed progress (or by a
// cached `current_value` column on event_participants, updated via trigger —
// mirrors the pattern in update_workout_total_volume / trigger_update_set_volume).

{/*export async function getEventLeaderboard(
  _eventId: number
): Promise<{ data: Array<{ userId: string; value: number }>; error: string | null }> {
  return { data: [], error: null };
}*/}

// ===== RSVP =====
// upsert() below assumes a unique constraint on (event_id, user_id) in
// event_participants. If that doesn't exist yet, add one — otherwise this will
// insert duplicate rows instead of updating status on repeat RSVPs.

export async function rsvpToEvent(
  eventId: number,
  userId: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase.from('event_participants').upsert(
      { event_id: eventId, user_id: userId, status: 'registered' },
      { onConflict: 'event_id,user_id' }
    );

    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('Error registering for event:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to register',
    };
  }
}

export async function cancelRsvp(
  eventId: number,
  userId: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('event_participants')
      .update({ status: 'cancelled' })
      .eq('event_id', eventId)
      .eq('user_id', userId);

    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('Error cancelling RSVP:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to cancel',
    };
  }
}