// src/components/features/events/EventListItem.tsx
import { getHostLabel } from '../../../lib/events/eventsHelpers';
import type { EventWithChallenge } from '../../../lib/events/eventsHelpers';

interface EventListItemProps {
  event: EventWithChallenge;
  onRsvp: () => void;
}

export default function EventListItem({ event, onRsvp }: EventListItemProps) {
  const date = new Date(event.start_date);
  const month = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const day = date.getDate();
  const hostLabel = getHostLabel(event);
  const kind = event.challenge ? 'Challenge' : 'Event';

  return (
    <div className="flex items-center gap-4 rounded-lg border border-gray-800 bg-[#1a1a2e] p-3">
      <div className="text-center w-14 flex-shrink-0">
        <div className="text-xs text-gray-500">{month}</div>
        <div className="text-2xl font-bold text-white">{day}</div>
      </div>
      <span
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
          event.challenge ? 'bg-[#5227FF]' : 'bg-cyan-400'
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-medium truncate">{event.title}</p>
        <p className="text-xs text-gray-500">
          {kind} · {event.is_virtual ? 'Virtual' : event.location || 'In person'} ·{' '}
          {hostLabel === 'official' ? 'Hosted by Strive Space' : 'Community hosted'}
        </p>
      </div>
      <button
        onClick={onRsvp}
        disabled={event.is_eligible === false || !!event.is_registered}
        className={`text-xs font-medium rounded-full px-3 py-1 border flex-shrink-0 ${
          event.is_registered
            ? 'text-gray-400 border-gray-700'
            : event.is_eligible === false
            ? 'text-gray-600 border-gray-800 cursor-not-allowed'
            : 'text-[#5227FF] border-[#5227FF]/50'
        }`}
      >
        {event.is_registered ? 'Going ✓' : event.is_eligible === false ? 'Not eligible' : 'RSVP'}
      </button>
    </div>
  );
}