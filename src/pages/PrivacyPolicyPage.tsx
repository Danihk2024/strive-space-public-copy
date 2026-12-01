import { useState } from 'react';
import { ChevronDown, Shield, Mail } from 'lucide-react';
import Footer from '../components/layout/Footer';
import { Helmet } from 'react-helmet-async';
// ─── Section registry ─────────────────────────────────────────────
// To add a new section: append an entry to SECTIONS.
// id        → unique key, used for accordion state
// title     → shown in the sidebar and section header
// content   → JSX rendered in the body. Use <P>, <Ul>, <Li>, <Highlight> helpers below.
// lastUpdated is global at the top of the file.

const LAST_UPDATED = 'August 2026';
const CONTACT_EMAIL = 'strivespaceapp@gmail.com';
const APP_NAME = 'Strive Space';

// ─── Small prose helpers so content stays consistent ─────────────
const P = ({ children }: { children: React.ReactNode }) => (
  <p className="text-gray-300 text-sm leading-relaxed mb-3">{children}</p>
);
const Ul = ({ children }: { children: React.ReactNode }) => (
  <ul className="list-none space-y-2 mb-3">{children}</ul>
);
const Li = ({ children }: { children: React.ReactNode }) => (
  <li className="flex items-start gap-2 text-gray-300 text-sm">
    <span className="text-[#5227FF] mt-1 shrink-0">▸</span>
    <span>{children}</span>
  </li>
);
const Highlight = ({ children }: { children: React.ReactNode }) => (
  <span className="text-white font-medium">{children}</span>
);

// ─── Sections ─────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    content: (
      <>
        <P>
          Welcome to <Highlight>{APP_NAME}</Highlight>. This Privacy Policy explains how we collect,
          use, and protect your information when you use our fitness tracking platform.
        </P>
        <P>
          By creating an account or using {APP_NAME}, you agree to the practices described in this
          policy. If you do not agree, please do not use the app.
        </P>
        <P>
          This policy applies to all users of {APP_NAME}, including free and subscribed accounts,
          across all platforms we operate on.
        </P>
      </>
    ),
  },
  {
    id: 'data-collected',
    title: 'What We Collect',
    content: (
      <>
        <P>We collect the following categories of information:</P>
        <P><Highlight>Account information</Highlight></P>
        <Ul>
          <Li>Email address</Li>
          <Li>First name, last name, and username</Li>
          <Li>Date of birth and gender (used for strength standards and analytics)</Li>
          <Li>Profile picture (stored securely in our private file storage)</Li>
          <Li>Location (country and city — Optional)</Li>
          <Li>Bio, website link, and account type</Li>
        </Ul>
        <P><Highlight>Fitness data</Highlight></P>
        <Ul>
          <Li>Workout logs: exercises, sets, reps, weight, duration, and notes</Li>
          <Li>Body metrics: current weight, height, and historical weight entries</Li>
          <Li>Personal records and progress milestones</Li>
          <Li>Workout templates you create</Li>
        </Ul>
        <P><Highlight>Usage data</Highlight></P>
        <Ul>
          <Li>Pages visited and features used within the app</Li>
          <Li>Device type and browser (for performance and compatibility)</Li>
          <Li>Timestamps of actions (e.g. when a workout was logged)</Li>
        </Ul>
      </>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How We Use Your Data',
    content: (
      <>
        <P>Your data is used exclusively to operate and improve {APP_NAME}. Specifically:</P>
        <Ul>
          <Li>Provide your workout history, analytics, and personal records</Li>
          <Li>Calculate strength standards, relative strength scores, and body metrics</Li>
          <Li>Power the social features — profiles, following, and activity feeds</Li>
          <Li>Send you a welcome email when you complete your profile</Li>
          <Li>Identify and fix bugs, crashes, and performance issues</Li>
          <Li>Improve features based on how the app is used in aggregate</Li>
        </Ul>
        
      </>
    ),
  },
  {
    id: 'storage',
    title: 'Data Storage & Security',
    content: (
      <>
        <P>
          {APP_NAME} is built on <Highlight>Supabase</Highlight>, a secure cloud platform. Your data
          is stored in databases and file storage hosted on Supabase infrastructure, which uses
          industry-standard encryption at rest and in transit (TLS/HTTPS).
        </P>
        <P><Highlight>Profile pictures</Highlight> are stored in a private storage bucket. They are
          never publicly accessible by URL — access requires a time-limited signed URL generated
          on demand.</P>
        <P><Highlight>Passwords</Highlight> are never stored in plain text. Authentication is
          handled by Supabase Auth using secure hashing.</P>
        <P>
          While we take reasonable precautions, no system is 100% secure. If you believe your
          account has been compromised, contact us immediately at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#5227FF] hover:underline">
            {CONTACT_EMAIL}
          </a>.
        </P>
      </>
    ),
  },
  {
    id: 'sharing',
    title: 'Sharing & Third Parties',
    content: (
      <>
        <P>We share your data with third parties only in the following limited situations:</P>
        <Ul>
          <Li>
            <Highlight>Supabase</Highlight> — our database and authentication provider. They process
            data on our behalf under their own privacy policy:
              <a href="https://supabase.com/privacy" className="text-[#5227FF] hover:underline">
             https://supabase.com/privacy
            </a>.
          </Li>
          <Li>
            <Highlight>Email provider</Highlight> — used to sign in and send transactional emails such as your
            welcome email. 
          </Li>
          <Li>
            <Highlight>Analytics providers</Highlight> — used to understand aggregate site traffic and usage patterns. 
            Privacy policy:
              <a href="https://policies.google.com/privacy" className="text-[#5227FF] hover:underline">
               https://policies.google.com/privacy
            </a>.
             
          </Li>
          <Li>
            <Highlight>LogRocket</Highlight> — a session recording and error-tracking tool we use to 
            diagnose bugs and technical issues. With your consent, LogRocket may record your on-screen interactions (clicks, navigation)
             and associate this with your account ID to help us investigate issues specific to your account. Input fields are masked,
              and network request/response data containing personal information is excluded from recordings.
              Privacy policy:
                        <a href="https://logrocket.com/privacy-policy/" className="text-[#5227FF] hover:underline">
               https://logrocket.com/privacy-policy/
            </a>.
          </Li>
          <Li>
            <Highlight>Sentry</Highlight> —an error-monitoring tool that alerts us to technical errors in the app. Privacy policy: https://sentry.io/privacy.
          </Li>
          <Li>
            <Highlight>Legal requirements</Highlight> — if required by law, court order, or to
            protect the safety of our users or the public.
          </Li>
        </Ul>
        <P>
          We do not share your fitness data, body metrics, or personal records with any third party
          for marketing, research, or commercial purposes.
        </P>
      </>
    ),
  },
  {
    id: 'social',
    title: 'Social Features & Public Data',
    content: (
      <>
        <P>
          {APP_NAME} includes social features. Depending on your privacy settings, the following
          may be visible to other users:
        </P>
        <Ul>
          <Li>Your username, display name, profile picture, and bio</Li>
          <Li>Your follower and following counts</Li>
          <Li>Workout activity</Li>
        </Ul>
        <P>
          If your account is set to <Highlight>private</Highlight>, your profile and activity are
          only visible to users you approve as followers.
        </P>
        <P>
          Body metrics (weight, height, body fat) are <Highlight>never</Highlight> shown publicly,
          regardless of your privacy setting.
        </P>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'Data Retention',
    content: (
      <>
        <P>
          We retain your data for as long as your account is active. If you delete your account,
          we will delete your personal data, except where
          we are required to retain it by law.
        </P>
        <P>
          Aggregate and anonymised analytics data may be retained
          indefinitely to improve the product.
        </P>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your Rights',
    content: (
      <>
        <P>Depending on your location, you may have the following rights regarding your data:</P>
        <Ul>
          {/* <Li><Highlight>Access</Highlight> — request a copy of the data we hold about you</Li> */}
          <Li><Highlight>Correction</Highlight> — update inaccurate or incomplete data via your profile settings</Li>
          <Li><Highlight>Deletion</Highlight> — request that your account and data be deleted</Li>
          {/* <Li><Highlight>Portability</Highlight> — request your data in a machine-readable format.Please allow additional processing time for this request.</Li> */}          <Li><Highlight>Objection</Highlight> — object to certain types of processing</Li>
        </Ul>
        <P>
          To exercise any of these rights, email us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#5227FF] hover:underline">
            {CONTACT_EMAIL}
          </a>. We will respond within 30 days.
        </P>
      </>
    ),
  },
  {
    id: 'children',
    title: "Children's Privacy",
    content: (
      <>
        <P>
          {APP_NAME} is not directed at children under the age of <Highlight>13</Highlight>.
          We do not knowingly collect personal data from children under 13. If you believe a child
          has provided us with their data, please contact us and we will delete it promptly.
        </P>
        <P>
          Users between 13 and 17 should use the app with the knowledge of a parent or guardian.
        </P>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    content: (
      <>
        <P>
          We may update this Privacy Policy from time to time. When we do, we will update the
          <Highlight> Last updated</Highlight> date at the top of this page. For significant changes,
          we will notify you via email.
        </P>
        <P>
          Continuing to use {APP_NAME} after changes are posted constitutes your acceptance of the
          updated policy.
        </P>
      </>
    ),
  },
  {
    id: 'contact',
    title: 'Contact Us',
    content: (
      <>
        <P>
          If you have any questions, concerns, or requests regarding this Privacy Policy or your
          personal data, please reach out to us:
        </P>
        <div className="flex items-center gap-3 bg-[#5227FF]/10 border border-[#5227FF]/30 rounded-lg px-4 py-3 mt-2">
          <Mail className="w-4 h-4 text-[#5227FF] shrink-0" />
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[#5227FF] text-sm hover:underline"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </>
    ),
  },
];

function PrivacyPage() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  // On mobile we use an accordion; on desktop a sidebar
  const [openMobile, setOpenMobile] = useState<string | null>(SECTIONS[0].id);

  const activeSection = SECTIONS.find(s => s.id === activeId)!;

  return (
    <>
    <Helmet>
  <title>Privacy Policy | Strive Space</title>
  <meta name="description" content="Read the Strive Space privacy policy to understand how we collect, use, and protect your personal data." />
  <link rel="canonical" href="https://strivespace.netlify.app/privacy-policy" />
  {/* Instruct search engines not to index this page, but allow them to follow links on it */}
  <meta name="robots" content="noindex, follow" />
</Helmet>
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start gap-4 mb-10">
          <div className="bg-[#5227FF]/20 border border-[#5227FF]/30 rounded-xl p-3 shrink-0 mt-1">
            <Shield className="w-6 h-6 text-[#5227FF]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
            <p className="text-gray-500 text-sm mt-1">Last updated: {LAST_UPDATED}</p>
            <p className="text-gray-400 text-sm mt-2 max-w-xl">
              We believe privacy is a right, not a feature. Here's exactly what we collect, why,
              and how you can control it.
            </p>
          </div>
        </div>

        {/* ── Desktop layout: sidebar + content ── */}
        <div className="hidden md:flex gap-8">

          {/* Sidebar */}
          <aside className="w-56 shrink-0">
            <nav className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden sticky top-6">
              {SECTIONS.map((section) => {
                const isActive = section.id === activeId;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveId(section.id)}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors border-l-2
                      ${isActive
                        ? 'bg-[#5227FF]/15 text-white border-[#5227FF]'
                        : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
                      }`}
                  >
                    {section.title}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content panel */}
          <div className="flex-1 bg-[#1a1a2e] border border-gray-800 rounded-xl p-8">
            <h2 className="text-xl font-semibold text-white mb-6">{activeSection.title}</h2>
            <div>{activeSection.content}</div>
          </div>
        </div>

        {/* ── Mobile layout: accordion ── */}
        <div className="md:hidden space-y-2">
          {SECTIONS.map((section) => {
            const isOpen = openMobile === section.id;
            return (
              <div
                key={section.id}
                className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenMobile(isOpen ? null : section.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-sm font-medium text-left"
                >
                  <span className={isOpen ? 'text-white' : 'text-gray-300'}>{section.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 border-t border-gray-800 pt-4">
                    {section.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
      <Footer />
    </div>
    </>
  );
}

export default PrivacyPage;