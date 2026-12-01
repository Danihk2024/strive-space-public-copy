import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { supabase } from './lib/supabaseClient';
import { queryClient } from './lib/tanstack-query/queryClient';
import type { Session } from '@supabase/supabase-js';
import { lazy, Suspense } from 'react';
import HomePage from './pages/HomePage';
import Layout from './components/layout/globalBg';
import ModernNavbar from './components/layout/ModernNavbar';
import ModernAppNavbar from './components/layout/ModernAppNavbar';
import { UserProvider } from './context/userProvider';
import ScrollManager from './components/App/ScrollManager';
import { Cardio } from 'ldrs/react'
import LandingPage from './pages/LandingPage';
import 'ldrs/react/Cardio.css';
import { HelmetProvider } from 'react-helmet-async';
//import Navbar  from './components/layout/Navbar';
import { useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
//import { Network } from 'lucide-react';
const SocialPage = lazy(() => import('./pages/SocialPage'));
const CompleteProfilePage = lazy(() => import('./pages/CompleteProfilePage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const SignupPage = lazy(() => import('./pages/SignUpPage'));
const LoginPage = lazy(() => import('./pages/LogInPage'));
const EditProfilePage = lazy(() => import('./pages/EditProfilePage'));
const AboutUsPage = lazy(() => import('./pages/AboutUsPage'));
const WorkoutPage = lazy(() => import('./pages/WorkoutPage'));
const StartWorkoutPage = lazy(() => import('./pages/StartWorkoutPage'));
const UserProfilePage = lazy(() => import('./pages/UserProfilePage'));
const SubscriptionPlanPage = lazy(() => import('./pages/SubscriptionPlanPage'));
const WorkoutHistoryPage = lazy(() => import('./pages/WorkoutHistoryPage'));
const MyTemplatesPage = lazy(() => import('./pages/MyTemplatesPage'));
const StartFromTemplatePage = lazy(() => import('./pages/StartFromTemplatePage'));
//law things
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfUsePage'));
const NewsArticlePage = lazy(() => import('./pages/NewsArticlePage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const ReleasesPage = lazy(() => import('./pages/ReleasesPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const FullCalendarExample = lazy(() => import('./pages/CalendarPage'));
const AccountDeletionPage = lazy(() => import('./pages/AccountDeletionPage'));
const MockPage = lazy(() => import('./pages/MockPage'));
//placeholders
//const UnavailablePage = lazy(() => import('./pages/PlaceHolders/UnavailablePage'));
//import LandingPage from './pages/LandingPage';
//user tracking
import usePageTracking from './hooks/usePageTracking';
import { initLogRocket } from './lib/user-tracking/logRocket';
import CookieBanner from './components/App/Cookies';
//test page
import ApiTestPage from './pages/test/ApiTestPage';
function PageTracker() {
  usePageTracking();
  return null;
}
function App() {
  const [networkError, setNetworkError] = useState(false);

  const [session, setSession] = useState<Session | null>(null);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [profileChecked, setProfileChecked] = useState<string | null>(null);
  const [deletionRequestedAt, setDeletionRequestedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  
  /*Password lock
  const [error, setError] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const correctPassword = 'mabaarf';

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === correctPassword) {
      setUnlocked(true);
    } else {
      setError('Wrong password');
    }
  };
*/
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        checkProfileStatus(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        checkProfileStatus(session.user.id);
      } else {
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  // Track page view on initial load 
  // if unlocked (bypasses usePageTracking which only tracks on route changes)
 useEffect(() => {
  if (typeof window.gtag !== "undefined") {
    
    // always fires, no personal data
    window.gtag("event", "page_visit", {
      anonymize_ip: true,
      page_path: "/",
    });

    // full tracking only with consent
    const consent = localStorage.getItem("analytics_consent");
    if (consent !== "true") return;
    
    window.gtag("event", "page_view", {
      page_path: "/",
      page_location: window.location.origin,
    });
    initLogRocket();
  }
}, []);
 // fires when unlocked changes, but condition limits it to locked state


  const checkProfileStatus = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("user_profiles")
      .select("profile_completed, deletion_scheduled_at, deletion_requested_at")
      .eq("id", userId)
      .single();

    if (error) {
      // Distinguish between "row not found" vs "network error"
      if (error.code === "PGRST116") {
        // row not found → new user
        setProfileCompleted(false);
      } else {
        // network or other error
        setNetworkError(true);
      }
      return;
    }

    setProfileCompleted(data?.profile_completed || false);
    setProfileChecked(data?.deletion_scheduled_at || null);
    setDeletionRequestedAt(data?.deletion_requested_at || null);
  } catch (err) {
    console.error("Error checking profile:", err);
    setNetworkError(true);
  } finally {
    setLoading(false);
  }
};


  if (loading) {
    return (
      <>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className=" mx-auto mb-4">

<Cardio
  size="100"
  stroke="4"
  speed="2"
  color="blue" 
/>
  </div>
        </div>
      </>
    );
  }

  /*if (!unlocked) {
   
    return (
      <>
<Layout>

      <div className="min-h-screen flex items-center justify-center bg-black/40">
      <div className='p-6'>
        <form
          onSubmit={handleUnlock}
          className="bg-white/80 p-6 rounded shadow-md text-center"
        >
          <h2 className="text-xl font-bold mb-4">Strive Space</h2>
          <div className="mb-2">Site under construction.
            <p className="text-sm text-gray-600">
  For inquiries, contact us at <a href="mailto:strivespaceapp@gmail.com" className="underline text-blue-500">strivespaceapp@gmail.com</a>
</p>
{<p className="text-sm text-gray-600">
  Follow us on Instagram: <a href="https://www.instagram.com/strive.space/" target="_blank" className="underline text-purple-500">@strive.space</a>
</p>}
             Enter password:</div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={error ? "border border-red-500 p-2 w-full mb-2 rounded-lg" : "border border-blue-600 p-2 w-full mb-2 rounded-lg"}
            
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded"
            >
            Enter
          </button>
          {error && <p className="text-red-500 mt-2">{error}</p>}
        </form>
        </div>
      </div>
            </Layout>
            </>
    );
  }
  
*/
// Layout for guests
 function GuestLayout({ children }: { children: React.ReactNode }) 
 { 
  const location = useLocation(); 
  //const isHome = location.pathname === "/";
  const isGuest = ["/", "/landing", "/about-us", "/privacy", "/terms", "/subscription-plans", "/releases", "/news/:page", "/news/1", "/news/article/:id"].includes(location.pathname)|| location.pathname.startsWith("/news/article/") || location.pathname.startsWith("/news/"); 
  return ( 
  <> {isGuest &&<ModernNavbar />} {children} 
  </> );
   }
  // Wrap everything with QueryClientProvider
  if (!session) {
    return (
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
        <BrowserRouter>
          <UserProvider>
            <PageTracker />
            <CookieBanner />
            <Layout>
                        <Suspense fallback={<div><Cardio size="100" stroke="4" speed="2" color="blue" /></div>}>
            <ScrollManager />
            <GuestLayout>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/landing" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/releases" element={<ReleasesPage />} />
              <Route path="/news" element={<Navigate to="/news/1" replace />} />
              <Route path="/news/:page" element={<NewsPage />} />
              <Route path="/news/article/:id" element={<NewsArticlePage />} />
              <Route path="/subscription-plans" element={<SubscriptionPlanPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </GuestLayout>
            </Suspense>
            </Layout>
          </UserProvider>
        </BrowserRouter>
        </HelmetProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    );
  }
if(networkError){
  return (
     <div className="min-h-screen flex items-center justify-center bg-[#0d0d1a]">
       <p>You’re offline — can’t load right now.</p> 
       </div> 
       );
}
  if (!profileCompleted ) {
    return (
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
        <BrowserRouter>
        <UserProvider>
        <PageTracker />
        <CookieBanner />
        <CompleteProfilePage />
        </UserProvider>
        </BrowserRouter>
        </HelmetProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    );
  }
if(session && profileChecked && deletionRequestedAt){
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
      <BrowserRouter>
        <UserProvider>
        <PageTracker />
        <CookieBanner />
              <Layout>
          <Suspense fallback={<div>Loading...</div>}>
            <ScrollManager />
            <ModernAppNavbar />
            <ErrorBoundary>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/releases" element={<ReleasesPage />} />
              <Route path="/news" element={<Navigate to="/news/1" replace />} />
              <Route path="/news/:page" element={<NewsPage />} />
              <Route path="/news/article/:id" element={<NewsArticlePage />} />
              <Route path="/subscription-plans" element={<SubscriptionPlanPage />} />
              <Route path="/account-deletion" element={<AccountDeletionPage scheduledAt={profileChecked} requestedAt={deletionRequestedAt} onCancel={() => setProfileChecked(null)} userId={session.user.id} />} />
              
              <Route path='*' element={<Navigate to="/account-deletion" replace />} />
                </Routes>
            </ErrorBoundary>
          </Suspense>
                        </Layout>
        </UserProvider>
      </BrowserRouter>
        </HelmetProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
      );
}
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
      <BrowserRouter>
        <UserProvider>
        <PageTracker />
        <CookieBanner />
              <Layout>
          <Suspense fallback={<div>Loading...</div>}>
            <ScrollManager />
            <ModernAppNavbar />
            <ErrorBoundary>
            <Routes>
              <Route path="/calendar" element={<FullCalendarExample />} />
              <Route path="/feature-test/Carousel" element={<MockPage />} />
              <Route path="/landing" element={<HomePage />} />
              <Route path="/" element={<LandingPage />} />
              <Route path="/admin-dashboard" element={<AdminPage />} />
              <Route path="/profile" element={<EditProfilePage />} />
              <Route path="/notifications" element={<NotificationsPage/>}/>
              <Route path="/social/:userId" element={<SocialPage />} />
              <Route path="/profile/:userId" element={<UserProfilePage />} />
              <Route path="/analytics/:userId" element={<AnalyticsPage />} />
              <Route path="/subscription-plans" element={<SubscriptionPlanPage />} />
              <Route path="/start-workout" element={<StartWorkoutPage />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} /> 
              <Route path="/terms" element={<TermsOfServicePage />} />             
              <Route path="/releases" element={<ReleasesPage />} />
              <Route path="/workout" element={<WorkoutPage />} />
              <Route path="/workout-history" element={<WorkoutHistoryPage />} />
              <Route path="/workout-template/:id" element={<MyTemplatesPage/>} />
              <Route path="/workout-template" element={<MyTemplatesPage/>} />
              <Route path="/template/start/:id" element={<StartFromTemplatePage/>} />
              <Route path="/events" element={<EventsPage/>}/>
              <Route path="/settings" element={<SettingsPage/>}/>
              <Route path="/news" element={<Navigate to="/news/1" replace />} />
              <Route path="/news/:page" element={<NewsPage />} />
              <Route path="/news/article/:id" element={<NewsArticlePage />} />
              <Route path="/test/api" element={<ApiTestPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </ErrorBoundary>
          </Suspense>
                        </Layout>
        </UserProvider>
      </BrowserRouter>
      </HelmetProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;