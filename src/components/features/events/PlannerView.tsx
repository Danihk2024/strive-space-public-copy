// src/components/features/events/PlannerView.tsx
import EventListItem from './EventListItem';
import type { EventWithChallenge } from '../../../lib/events/eventsHelpers';

interface PlannerViewProps {
  events: EventWithChallenge[];
  onRsvp: (eventId: number) => void;
}

function groupByWeek(events: EventWithChallenge[]) {
  const now = new Date();
  const startOfThisWeek = new Date(now);
  startOfThisWeek.setDate(now.getDate() - now.getDay());
  startOfThisWeek.setHours(0, 0, 0, 0);
  const startOfNextWeek = new Date(startOfThisWeek);
  startOfNextWeek.setDate(startOfThisWeek.getDate() + 7);
  const startOfWeekAfter = new Date(startOfNextWeek);
  startOfWeekAfter.setDate(startOfNextWeek.getDate() + 7);

  const thisWeek: EventWithChallenge[] = [];
  const nextWeek: EventWithChallenge[] = [];
  const later: EventWithChallenge[] = [];

  events.forEach((event) => {
    const date = new Date(event.start_date);
    if (date < startOfNextWeek) thisWeek.push(event);
    else if (date < startOfWeekAfter) nextWeek.push(event);
    else later.push(event);
  });

  return { thisWeek, nextWeek, later };
}

// NOTE: the mini month-calendar grid from the mockup isn't wired up here —
// it's pure date math with no data dependency, so it's a good follow-up once
// this grouped-list version is confirmed to feel right. Left out for now to
// keep this PR focused on the parts that touch real data.
export default function PlannerView({ events, onRsvp }: PlannerViewProps) {
  const { thisWeek, nextWeek, later } = groupByWeek(events);
  const registeredCount = events.filter((e) => e.is_registered).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      <div>
        {thisWeek.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">THIS WEEK</h3>
            <div className="space-y-2 mb-6">
              {thisWeek.map((event) => (
                <EventListItem key={event.id} event={event} onRsvp={() => onRsvp(event.id)} />
              ))}
            </div>
          </>
        )}

        {nextWeek.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">NEXT WEEK</h3>
            <div className="space-y-2 mb-6">
              {nextWeek.map((event) => (
                <EventListItem key={event.id} event={event} onRsvp={() => onRsvp(event.id)} />
              ))}
            </div>
          </>
        )}

        {later.length > 0 && (
          <>
            <h3 className="text-sm font-semibold text-gray-400 mb-2">LATER</h3>
            <div className="space-y-2">
              {later.map((event) => (
                <EventListItem key={event.id} event={event} onRsvp={() => onRsvp(event.id)} />
              ))}
            </div>
          </>
        )}

        {events.length === 0 && <p className="text-gray-500 text-sm">Nothing scheduled yet.</p>}
      </div>

      <div className="space-y-4">
        <div className="rounded-xl border border-gray-800 bg-[#1a1a2e] p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-3">YOUR STANDING</h3>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold text-white">{registeredCount}</p>
              <p className="text-xs text-gray-500">Registered</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">—</p>
{ /*leaderboard rank             
              
  <p className="text-xs text-gray-500">Leaderboard rank (soon)</p>
*/}            </div>
          </div>
        </div>
      </div>
    </div>
  );
}