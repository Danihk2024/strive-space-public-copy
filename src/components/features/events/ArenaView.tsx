// src/components/features/events/ArenaView.tsx
import ChallengeCard from './ChallengeCard';
import EventListItem from './EventListItem';
import type { EventWithChallenge } from '../../../lib/events/eventsHelpers';

interface ArenaViewProps {
  events: EventWithChallenge[];
  onJoin: (eventId: number) => void;
}

export default function ArenaView({ events, onJoin }: ArenaViewProps) {
  const challenges = events.filter((e) => e.challenge);
  const plainEvents = events.filter((e) => !e.challenge);
  const featured = challenges[0];
  const restChallenges = challenges.slice(1);

  return (
    <div>
      {featured && (
        <div className="rounded-2xl border border-[#5227FF]/40 bg-gradient-to-br from-[#1a1a2e] to-[#171728] p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-56 h-56 rounded-full bg-[#5227FF]/10 blur-2xl" />
          <div className="flex flex-col sm:flex-row items-center gap-6 relative">
            <div className="text-center sm:text-left flex-1">
              <h2 className="text-2xl font-bold text-white">{featured.title}</h2>
              {featured.description && (
                <p className="text-gray-400 text-sm mt-1">{featured.description}</p>
              )}
              <p className="text-xs text-gray-500 mt-3">
                {featured.current_participants} participating ·{' '}
                {featured.progress?.available
                  ? `${featured.progress.percent ?? 0}% average progress`
                  : 'Leaderboard and progress tracking coming soon'}
              </p>
            </div>
            <button
              onClick={() => onJoin(featured.id)}
              disabled={featured.is_eligible === false || !!featured.is_registered}
              className="bg-white text-[#0d0d1a] font-semibold px-6 py-2.5 rounded-lg text-sm whitespace-nowrap disabled:opacity-60"
            >
              {featured.is_registered
                ? 'Joined ✓'
                : featured.is_eligible === false
                ? 'Not eligible'
                : 'Join challenge'}
            </button>
          </div>
        </div>
      )}

      <h3 className="text-lg font-semibold text-white mb-3">Open challenges</h3>
      {restChallenges.length === 0 && !featured ? (
        <p className="text-gray-500 text-sm mb-10">No challenges open right now.</p>
      ) : restChallenges.length === 0 ? (
        <p className="text-gray-500 text-sm mb-10">That's the only one running right now.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {restChallenges.map((event) => (
            <ChallengeCard key={event.id} event={event} onJoin={() => onJoin(event.id)} />
          ))}
        </div>
      )}

      <h3 className="text-lg font-semibold text-white mb-3">Upcoming events</h3>
      {plainEvents.length === 0 ? (
        <p className="text-gray-500 text-sm">No events scheduled.</p>
      ) : (
        <div className="space-y-3">
          {plainEvents.map((event) => (
            <EventListItem key={event.id} event={event} onRsvp={() => onJoin(event.id)} />
          ))}
        </div>
      )}
    </div>
  );
}