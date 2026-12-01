import type { ReactNode } from 'react';
import bgLogo from '../../assets/logo.jpg';
import logoMark from '../../assets/logo-no-bg.png';

export type AuthMode = 'login' | 'signup';

interface AuthLayoutProps {
  mode: AuthMode;
  children: ReactNode;
}

const COPY = {
  login: { title: 'Login', tagline: 'Track your fitness journey' },
  signup: { title: 'Create Account', tagline: 'Start your fitness journey today' },
} as const;

export default function AuthLayout({ mode, children }: AuthLayoutProps) {
  const copy = COPY[mode];

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Left: brand panel (desktop only) */}
      <aside
        className="relative hidden bg-cover bg-center md:flex"
        style={{ backgroundImage: `url(${bgLogo})` }}
      >
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 flex w-full flex-col items-center justify-center gap-4 p-12 text-center text-white">
          <img src={logoMark} alt="" className="h-24 w-auto" />
          <p className="bg-gradient-to-br from-blue-400 to-purple-500 bg-clip-text text-5xl font-bold text-transparent">
            Strive Space
          </p>
          <p className="max-w-sm text-lg text-gray-200">{copy.tagline}</p>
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