import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { FormEvent } from 'react';
import { supabase } from '../lib/supabaseClient';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Helmet } from 'react-helmet-async';
import Footer from '../components/layout/Footer';
// Swap this one line to compare variants:
// '../components/layout/AuthLayoutBrand' or '../components/layout/AuthLayoutAnalytics'
import AuthLayout from '../components/layout/AuthLayoutAnalytics';

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin, // or a specific callback URL
        },
      });
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google login failed');
    }
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        if (loginError.message.includes('Invalid login credentials')) {
          throw new Error('Invalid email or password. Please check and try again.');
        }
        throw loginError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Log In | Strive Space</title>
        <meta name="description" content="Log in to your Strive Space account to track workouts and view your fitness analytics." />
        <link rel="canonical" href="https://strivespace.netlify.app/login" />
        <meta property="og:title" content="Log In | Strive Space" />
        <meta property="og:url" content="https://strivespace.netlify.app/login" />
      </Helmet>

      <AuthLayout mode="login">
        {/* Google is the only working path for now */}
        <Button
          type="button"
          variant="empty"
          size="medium"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white text-gray-900"
          onClick={handleGoogleLogin}
        >
          <img
            src="https://www.svgrepo.com/show/355037/google.svg"
            alt="Google logo"
            className="h-5 w-5"
          />
          Continue with Google
        </Button>

         {/* New Google users get an account created here, so state acceptance next to the action */}
        <p className="mt-3 text-center text-xs text-gray-400">
          New here? Continuing creates your account and means you accept our{' '}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            Terms of Use
          </a>{' '}
          and{' '}
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:underline"
          >
            Privacy Policy
          </a>
          .
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded border border-red-500 bg-red-900/30 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-gray-400">Email sign-in coming soon</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Email/password form: kept as-is (disabled), visually muted */}
        <form onSubmit={handleLogin} className="space-y-4 text-white opacity-60">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
            required
            disabled
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled
            className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
          />

          <Button
            type="submit"
            variant="primary"
            size="medium"
            disabled={true} //{loading}
            className="w-full rounded-full"
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="font-medium text-blue-400 hover:underline"
          >
            Sign up here
          </button>
        </div>
      </AuthLayout>

      <Footer />
    </>
  );
}

export default LoginPage;