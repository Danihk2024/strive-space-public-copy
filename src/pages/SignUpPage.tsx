import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { FormEvent } from 'react';
import { supabase } from '../lib/supabaseClient';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Helmet } from 'react-helmet-async';
import Footer from '../components/layout/Footer';
import AuthLayout from '../components/layout/AuthLayoutAnalytics';

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasAgreed, setHasAgreed] = useState(false); // State for consent checkbox

  const handleGoogleLogin = async () => {
    if (!hasAgreed) {
      setError('Please agree to the Terms and Privacy Policy to continue.');
      return;
    }
    setError('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google login failed');
    }
  };

  const handleSignup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const { error: signupError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signupError) throw signupError;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasAgreed) setError('');
  }, [hasAgreed]);

  return (
    <>
      <Helmet>
        <title>Create Your Free Account | Strive Space</title>
        <meta name="description" content="Join Strive Space for free. Track your workouts, monitor personal records, and connect with your fitness community." />
        <link rel="canonical" href="https://strivespace.netlify.app/signup" />
        <meta property="og:title" content="Create Your Free Account | Strive Space" />
        <meta property="og:description" content="Join Strive Space for free. Track your workouts, monitor personal records, and connect with your fitness community." />
        <meta property="og:url" content="https://strivespace.netlify.app/signup" />
        <meta property="og:image" content="https://strivespace.netlify.app/logo-blue.png" />
      </Helmet>

      <AuthLayout mode="signup">
        {/* Consent sits directly above the only working action */}
        <label className="mb-4 flex cursor-pointer items-start gap-3 text-sm text-gray-300">
          <input
            type="checkbox"
            checked={hasAgreed}
            onChange={() => setHasAgreed(!hasAgreed)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-blue-500"
          />
          <span>
            I agree to the{' '}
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
          </span>
        </label>

        {/* Primary action: looks inactive until consent is given, still clickable to show the message */}
        <Button
          type="button"
          variant="empty"
          size="medium"
          className={`flex w-full items-center justify-center gap-2 rounded-full bg-white text-gray-900 transition-opacity ${
            hasAgreed ? 'opacity-100' : 'opacity-60'
          }`}
          onClick={handleGoogleLogin}
        >
          <img
            src="https://www.svgrepo.com/show/355037/google.svg"
            alt="Google logo"
            className="h-5 w-5"
          />
          Continue with Google
        </Button>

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
          <span className="text-xs text-gray-400">Email sign-up coming soon</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Email/password form: kept as-is (disabled), visually muted */}
        <form onSubmit={handleSignup} className="space-y-4 text-white opacity-60">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            disabled
            className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled
            className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
          />

          <Input
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            disabled
            className="bg-[#222] text-white border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#5227FF]"
          />

          <Button
            type="submit"
            variant="primary"
            size="medium"
            disabled={true}
            className="w-full rounded-full"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="font-medium text-blue-400 hover:underline"
          >
            Login
          </button>
        </div>
      </AuthLayout>

      <Footer />
    </>
  );
}

export default SignupPage;