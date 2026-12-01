


export const HOSTNAME = 'https://www.strivespace.netlify.app';













/*
import { lazy } from 'react'
import { Navigate } from 'react-router-dom'

// ─── Public pages (will be prerendered) ───────────────────────
const LandingPage         = lazy(() => import('./pages/LandingPage'))
const HomePage            = lazy(() => import('./pages/HomePage'))
const LoginPage           = lazy(() => import('./pages/LogInPage'))
const SignupPage          = lazy(() => import('./pages/SignUpPage'))
const AboutUsPage         = lazy(() => import('./pages/AboutUsPage'))
const PrivacyPolicyPage   = lazy(() => import('./pages/PrivacyPolicyPage'))
const SubscriptionPlanPage = lazy(() => import('./pages/SubscriptionPlanPage'))

// ─── Auth-protected pages (CSR only) ──────────────────────────
const EditProfilePage       = lazy(() => import('./pages/EditProfilePage'))
const SocialPage            = lazy(() => import('./pages/SocialPage'))
const UserProfilePage       = lazy(() => import('./pages/UserProfilePage'))
const AnalyticsPage         = lazy(() => import('./pages/AnalyticsPage'))
const WorkoutPage           = lazy(() => import('./pages/WorkoutPage'))
const WorkoutHistoryPage    = lazy(() => import('./pages/WorkoutHistoryPage'))
const StartWorkoutPage      = lazy(() => import('./pages/StartWorkoutPage'))
const MyTemplatesPage       = lazy(() => import('./pages/MyTemplatesPage'))
const StartFromTemplatePage = lazy(() => import('./pages/StartFromTemplatePage'))
const NotificationsPage     = lazy(() => import('./pages/NotificationsPage'))
const EventsPage            = lazy(() => import('./pages/EventsPage'))
const SettingsPage          = lazy(() => import('./pages/SettingsPage'))
const AdminPage             = lazy(() => import('./pages/AdminPage'))
const CompleteProfilePage   = lazy(() => import('./pages/CompleteProfilePage'))

// ─── Dev/test only ────────────────────────────────────────────
const FullCalendarExample   = lazy(() => import('./pages/CalendarPage'))
const MockPage              = lazy(() => import('./pages/MockPage'))

export const routes = [
  // Public
  { path: '/',                          component: LandingPage },
  { path: '/landing',                   component: HomePage },
  { path: '/login',                     component: LoginPage },
  { path: '/signup',                    component: SignupPage },
  { path: '/about-us',                  component: AboutUsPage },
  { path: '/privacy',                   component: PrivacyPolicyPage },
  { path: '/subscription-plans',        component: SubscriptionPlanPage },

  // Auth-protected
  { path: '/profile',                   component: EditProfilePage },
  { path: '/social/:userId',            component: SocialPage },
  { path: '/profile/:userId',           component: UserProfilePage },
  { path: '/analytics/:userId',         component: AnalyticsPage },
  { path: '/workout',                   component: WorkoutPage },
  { path: '/workout-history',           component: WorkoutHistoryPage },
  { path: '/start-workout',             component: StartWorkoutPage },
  { path: '/workout-template',          component: MyTemplatesPage },
  { path: '/workout-template/:id',      component: MyTemplatesPage },
  { path: '/template/start/:id',        component: StartFromTemplatePage },
  { path: '/notifications',             component: NotificationsPage },
  { path: '/events',                    component: EventsPage },
  { path: '/settings',                  component: SettingsPage },
  { path: '/admin-dashboard',           component: AdminPage },
  { path: '/complete-profile',          component: CompleteProfilePage },

  // Dev/test
  { path: '/calendar',                  component: FullCalendarExample },
  { path: '/feature-test/Carousel',     component: MockPage },

  // Fallback
  { path: '*', component: () => <Navigate to="/" replace /> },
]*/