// src/components/features/events/ChallengeCard.tsx
import { getHostLabel } from '../../../lib/events/eventsHelpers';
import type { EventWithChallenge } from '../../../lib/events/eventsHelpers';

interface ChallengeCardProps {
  event: EventWithChallenge;
  onJoin: () => void;
}

export default function ChallengeCard({ event, onJoin }: ChallengeCardProps) {
  const hostLabel = getHostLabel(event);
  const daysLeft = event.end_date
    ? Math.max(0, Math.ceil((new Date(event.end_date).getTime() - Date.now()) / 86400000))
    : null;

  return (
    <div className="rounded-xl border border-gray-800 bg-[#1a1a2e] p-5 hover:border-[#5227FF]/50 transition">
      <div className="flex justify-between items-start mb-3 gap-2">
        <span
          className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
            hostLabel === 'official'
              ? 'text-amber-400 bg-amber-400/10'
              : 'text-cyan-400 bg-cyan-400/10'
          }`}
        >
          {hostLabel === 'official' ? 'Hosted by Strive Space' : 'Community hosted'}
        </span>
        {daysLeft !== null && (
          <span className="text-xs text-gray-500 whitespace-nowrap">Ends in {daysLeft}d</span>
        )}
      </div>

      <h4 className="font-semibold text-white">{event.title}</h4>
      {event.description && (
        <p className="text-sm text-gray-400 mt-1 line-clamp-2">{event.description}</p>
      )}

      {event.progress?.available ? (
        <>
          <div className="h-1.5 rounded-full bg-[#23233a] mt-4 overflow-hidden">
            <div
              className="h-full bg-[#5227FF]"
              style={{ width: `${event.progress.percent ?? 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>{event.current_participants} joined</span>
            <span>{event.progress.percent ?? 0}% avg progress</span>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
          <span>{event.current_participants} joined</span>
          <span className="italic">Progress tracking coming soon</span>
        </div>
      )}

      <button
        onClick={onJoin}
        disabled={event.is_eligible === false || !!event.is_registered}
        className={`mt-4 w-full text-sm font-medium py-2 rounded-lg transition ${
          event.is_registered
            ? 'bg-gray-800 text-gray-400 cursor-default'
            : event.is_eligible === false
            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
            : 'bg-[#5227FF] text-white hover:bg-[#6a45ff]'
        }`}
      >
        {event.is_registered
          ? 'Joined ✓'
          : event.is_eligible === false
          ? 'Not eligible'
          : 'Join'}
      </button>
    </div>
  );
}