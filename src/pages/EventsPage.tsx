// src/pages/app/EventsPage.tsx
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import Footer from '../components/layout/Footer';
import ArenaView from '../components/features/events/ArenaView';
import PlannerView from '../components/features/events/PlannerView';
import { useUpcomingEvents, useRsvpToEvent } from '../hooks/useEventsQueries';
import 'ldrs/react/Cardio.css';
import { Cardio } from 'ldrs/react';
type ViewMode = 'arena' | 'planner';

export default function EventsPage() {
  const [view, setView] = useState<ViewMode>('arena');
  const [userId, setUserId] = useState<string | null>(null);
  const { data: events, isLoading, error } = useUpcomingEvents();
  const rsvp = useRsvpToEvent();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  const handleJoin = (eventId: number) => {
    if (!userId) return;
    rsvp.mutate({ eventId, userId });
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#0f0f1e] text-white"
    >

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-4 md:mt-8 md:px-6 lg:px-8 py-6">
        <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white drop-shadow-lg">
              Events &amp; Challenges
            </h1>
            <p className="text-gray-300 mt-1 text-sm sm:text-base">
              Compete, show up, and track what's coming.
            </p>
          </div>

          <div className="flex gap-1 bg-[#1a1a2e] border border-gray-800 rounded-lg p-1 text-sm">
            <button
              onClick={() => setView('arena')}
              className={`px-4 py-1.5 rounded-md font-medium transition ${
                view === 'arena' ? 'bg-[#5227FF] text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Arena
            </button>
            <button
              onClick={() => setView('planner')}
              className={`px-4 py-1.5 rounded-md font-medium transition ${
                view === 'planner' ? 'bg-[#5227FF] text-white' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Planner
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Cardio size="100" stroke="4" speed="2" color="blue" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {(error as Error).message}
          </div>
        ) : view === 'arena' ? (
          <ArenaView events={events || []} onJoin={handleJoin} />
        ) : (
          <PlannerView events={events || []} onRsvp={handleJoin} />
        )}
      </main>

      <Footer />
    </div>
  );
}