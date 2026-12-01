import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Trophy } from 'lucide-react';
import bgLogo from '../../assets/logo.jpg';
import logoMark from '../../assets/logo-blue.webp';

export type AuthMode = 'login' | 'signup';

interface AuthLayoutProps {
  mode: AuthMode;
  children: ReactNode;
}

const COPY = {
  login: { title: 'Login', tagline: 'Track your fitness journey' },
  signup: { title: 'Create Account', tagline: 'Start your fitness journey today' },
} as const;

// Static sample data, purely illustrative. Values are relative bar heights (%).
const SAMPLE_WEEK = [
  { day: 'Mon', value: 55 },
  { day: 'Tue', value: 0 },
  { day: 'Wed', value: 70 },
  { day: 'Thu', value: 40 },
  { day: 'Fri', value: 85 },
  { day: 'Sat', value: 100 },
  { day: 'Sun', value: 0 },
];

function SampleWeekCard() {
  const [mounted, setMounted] = useState(false);

  // One-time reveal: bars grow from 0 after first paint.
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="w-full max-w-sm rounded-2xl border border-white/10 bg-black/50 p-5 text-left backdrop-blur-md"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-300">Weekly volume</p>
          <p className="text-3xl font-bold text-white">12,480 kg</p>
        </div>
        <p className="rounded-full bg-green-500/15 px-2 py-1 text-xs font-medium text-green-400">
          +8% vs last week
        </p>
      </div>

      <div className="mt-5 flex h-28 items-end gap-2">
        {SAMPLE_WEEK.map(({ day, value }) => (
          <div key={day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <div className="flex w-full flex-1 items-end">
              <div
                className={`min-h-[4px] w-full rounded-t-md transition-[height] duration-700 ease-out motion-reduce:transition-none ${
                  value === 0 ? 'bg-white/15' : 'bg-gradient-to-t from-blue-500 to-purple-500'
                }`}
                style={{ height: mounted ? `${value}%` : '0%' }}
              />
            </div>
            <span className="text-xs text-gray-400">{day}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3 rounded-xl border border-yellow-400/30 bg-yellow-400/10 p-3">
        <Trophy className="h-5 w-5 shrink-0 text-yellow-400" />
        <div>
          <p className="text-sm font-medium text-white">New personal record</p>
          <p className="text-xs text-gray-300">Bench press, 80 kg x 6 reps</p>
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-400">Sample data</p>
    </div>
  );
}

export default function AuthLayout({ mode, children }: AuthLayoutProps) {
  const copy = COPY[mode];

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Left: brand + analytics preview (desktop only) */}
      <aside
        className="relative hidden bg-cover bg-center md:flex"
        style={{ backgroundImage: `url(${bgLogo})` }}
      >
        <div className="absolute inset-0 bg-black/65" />
        <div className="relative z-10 flex w-full flex-col justify-between gap-10 p-12 text-white">
          <div className="flex items-center gap-3">
            <img src={logoMark} alt="" className="h-10 w-auto" />
            <p className="bg-gradient-to-br from-blue-400 to-purple-500 bg-clip-text text-2xl font-bold text-transparent">
              Strive Space
            </p>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <p className="max-w-md text-4xl font-bold leading-tight">{copy.tagline}</p>
              <p className="mt-3 max-w-sm text-gray-300">
                See your volume, personal records and progress in one place.
              </p>
            </div>
            <SampleWeekCard />
          </div>

          <div />
        </div>
      </aside>

      {/* Right: form side */}
      <section className="flex items-center justify-center bg-[#141414] px-6 py-10 text-white">
        <div className="w-full max-w-md">
          {/* Mobile-only brand header */}
          <div className="mb-8 flex items-center justify-center gap-3 md:hidden">
            <img src={logoMark} alt="" className="h-12 w-auto" />
            <p className="bg-gradient-to-br from-blue-400 to-purple-500 bg-clip-text text-3xl font-bold text-transparent">
              Strive Space
            </p>
          </div>

          <h1 className="text-3xl font-semibold">{copy.title}</h1>
          <p className="mt-1 text-gray-400 md:hidden">{copy.tagline}</p>
          <div className="mb-8" />

          {children}
        </div>
      </section>
    </div>
  );
}