import { useState } from 'react';
import { ChevronDown, FileText, Mail, AlertTriangle } from 'lucide-react';
import Footer from '../components/layout/Footer';
import { Helmet } from 'react-helmet-async';
// ─── Section registry ─────────────────────────────────────────────
// To add a new section: append an entry to SECTIONS.
// id        → unique key, used for accordion state
// title     → shown in the sidebar and section header
// content   → JSX rendered in the body. Use <P>, <Ul>, <Li>, <Highlight>, <Placeholder> helpers below.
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
// Flags content that is a legal/business decision still pending — visually
// obvious so it never accidentally ships unfinished. Search "<Placeholder"
// before publishing this page.
const Placeholder = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-300 border border-amber-500/40 rounded px-2 py-0.5 text-xs font-mono align-middle">
    <AlertTriangle className="w-3 h-3 shrink-0" />
    {children}
  </span>
);

// ─── Sections ─────────────────────────────────────────────────────
const SECTIONS = [
  {
    id: 'agreement',
    title: 'Agreement to Terms',
    content: (
      <>
        <P>
          These Terms of Use ("<Highlight>Terms</Highlight>") are a binding agreement between you
          and <Highlight>{APP_NAME}</Highlight> ("we," "us," "our"). They govern your access to and
          use of the {APP_NAME} website and application (the "<Highlight>Service</Highlight>").
        </P>
        <P>
          By creating an account, or by otherwise accessing or using the Service, you agree to be
          bound by these Terms. If you do not agree, do not use the Service.
        </P>
        <P>
          These Terms work together with our{' '}
          <a href="/privacy" className="text-[#5227FF] hover:underline">
            Privacy Policy
          </a>
          , which explains how we collect and use your data. Both apply to your use of the Service.
        </P>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Eligibility & Account',
    content: (
      <>
        <P>To use {APP_NAME}, you must:</P>
        <Ul>
          <Li>Be at least <Highlight>13 years old</Highlight>. If you are between 13 and 17, you confirm you have a parent or guardian's permission to use the Service.</Li>
          <Li>Provide accurate, current information when creating your account.</Li>
          <Li>Keep your login credentials confidential — you are responsible for all activity under your account.</Li>
          <Li>Use only <Highlight>one account per person</Highlight>, unless we approve otherwise in writing.</Li>
        </Ul>
        <P>
          You must notify us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#5227FF] hover:underline">
            {CONTACT_EMAIL}
          </a>{' '}
          as soon as you become aware of any unauthorized use of your account.
        </P>
      </>
    ),
  },
  {
    id: 'description',
    title: 'Description of Service',
    content: (
      <>
        <P>{APP_NAME} is a fitness tracking platform that lets you:</P>
        <Ul>
          <Li>Log workouts, sets, reps, and other exercise data</Li>
          <Li>Track personal records, body metrics, and relative strength scores</Li>
          <Li>Create and follow workout templates</Li>
          <Li>View analytics and progress dashboards</Li>
          <Li>Connect with other users through social/profile features</Li>
        </Ul>
        <P>
          We may add, change, or remove features at any time, including features available only to
          Pro subscribers. We'll make reasonable efforts to communicate significant changes, but we
          don't guarantee any specific feature will remain available indefinitely.
        </P>
      </>
    ),
  },
  {
    id: 'health-disclaimer',
    title: 'Health & Fitness Disclaimer',
    content: (
      <>
        <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 mb-4">
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-red-200 text-sm leading-relaxed">
            {APP_NAME} does not provide medical advice. Nothing in the Service is a substitute for
            professional medical or fitness guidance.
          </p>
        </div>
        <P>
          {APP_NAME} is a tracking and analytics tool, not a medical device, physician, or certified
          personal trainer. Strength standards, relative strength scores, workout templates, and any
          other guidance shown in the app are provided <Highlight>for informational purposes only</Highlight>.
        </P>
        <P>
          Before starting any exercise program, or if you have any pre-existing health condition,
          injury, or concern, you should consult a qualified physician or healthcare provider.
        </P>
        <P>
          You acknowledge that physical exercise carries inherent risk of injury. By using the
          Service, you voluntarily assume all risks associated with exercise and physical activity,
          including risks arising from workouts, templates, or targets you view or create within the
          app. You are solely responsible for exercising within your own physical limits and for any
          decision to follow, modify, or disregard content in the Service.
        </P>
      </>
    ),
  },
  {
    id: 'subscriptions',
    title: 'Subscriptions & Payments',
    content: (
      <>
        <P>
          {APP_NAME} offers a free tier and a paid <Highlight>Pro</Highlight> subscription tier with
          additional features (such as extended analytics history, weekly/yearly filters, and
          workout templates).
        </P>
        <P><Highlight>Billing & renewal</Highlight></P>
        <Ul>
          <Li>Pro subscriptions are billed on a recurring basis (monthly or yearly, as selected at purchase).</Li>
          <Li>Subscriptions renew automatically unless cancelled before the renewal date.</Li>
          <Li>We may change subscription pricing going forward; we'll notify existing subscribers before a price change takes effect on their next billing cycle.</Li>
        </Ul>
        <P><Highlight>Cancellations & refunds</Highlight></P>
        <P>
          Our refund policy is currently{' '}
          <Placeholder>PLACEHOLDER — refund policy not yet finalized</Placeholder>. This section
          will be updated with the finalized policy (e.g. no-refund/cancel-anytime, prorated
          refunds, or case-by-case) before the Pro tier is publicly launched. Do not treat this
          section as complete or binding until the placeholder is replaced.
        </P>
        <P>
          You can cancel your subscription at any time from your account settings. Unless stated
          otherwise at the time of purchase, cancelling stops future renewals but does not
          automatically entitle you to a refund for the current billing period.
        </P>
      </>
    ),
  },
  {
    id: 'user-content',
    title: 'User Content & Conduct',
    content: (
      <>
        <P>
          "<Highlight>User Content</Highlight>" means anything you create, upload, or share through
          the Service — workout templates, profile information, posts, comments, and similar
          content.
        </P>
        <P>
          You retain ownership of your User Content. By posting it, you grant {APP_NAME} a
          non-exclusive, worldwide, royalty-free license to host, store, display, and distribute it
          within the Service, solely for the purpose of operating and improving the Service (for
          example, showing your public templates to other users, or your activity to your
          followers).
        </P>
        <P>You agree not to:</P>
        <Ul>
          <Li>Post content that is unlawful, harassing, hateful, or sexually explicit</Li>
          <Li>Impersonate another person or misrepresent your affiliation with anyone</Li>
          <Li>Upload content you don't have the rights to share</Li>
          <Li>Use the Service to spam, scrape, or harvest other users' data</Li>
          <Li>Attempt to reverse-engineer, disrupt, or gain unauthorized access to the Service</Li>
          <Li>Use automated tools (bots, scripts) to interact with the Service without our written permission</Li>
        </Ul>
        <P>
          We may remove any User Content, or suspend the account that posted it, if we reasonably
          believe it violates these Terms — see <Highlight>Termination</Highlight> below.
        </P>
      </>
    ),
  },
  {
    id: 'social',
    title: 'Social Features',
    content: (
      <>
        <P>
          {APP_NAME} includes optional social features — following other users, public profiles,
          and public workout templates.
        </P>
        <Ul>
          <Li>What's visible to others depends on your account's privacy setting (public or private), as described in our Privacy Policy.</Li>
          <Li>You can block or report another user or their content directly from the app.</Li>
          <Li>We may review reported content and, at our discretion, remove content or restrict accounts that violate these Terms.</Li>
        </Ul>
        <P>
          We are not responsible for User Content posted by other users, including workout templates
          or advice shared by other members. Use judgment before following programming created by
          another user.
        </P>
      </>
    ),
  },
  {
    id: 'ip',
    title: 'Intellectual Property',
    content: (
      <>
        <P>
          The Service — including its design, branding, logo, code, and features (excluding your
          own User Content) — is owned by {APP_NAME} and protected by intellectual property law.
          Nothing in these Terms transfers any of that ownership to you.
        </P>
        <P>
          We grant you a limited, non-exclusive, non-transferable, revocable license to access and
          use the Service for your personal, non-commercial use, subject to these Terms. You may not
          copy, modify, distribute, sell, or lease any part of the Service, or reverse-engineer any
          underlying software, except where permitted by law.
        </P>
      </>
    ),
  },
  {
    id: 'termination',
    title: 'Termination',
    content: (
      <>
        <P>
          You may stop using the Service and delete your account at any time from your account
          settings. Deleting your account follows the process described in our{' '}
          <a href="/privacy-policy" className="text-[#5227FF] hover:underline">
            Privacy Policy
          </a>.
        </P>
        <P>
          We may suspend or terminate your access to the Service, with or without notice, if we
          reasonably believe you have violated these Terms, engaged in fraudulent or harmful
          conduct, or if required to do so by law.
        </P>
        <P>
          Sections of these Terms that by their nature should survive termination — including{' '}
          <Highlight>Health & Fitness Disclaimer</Highlight>,{' '}
          <Highlight>Disclaimers & Limitation of Liability</Highlight>,{' '}
          <Highlight>Indemnification</Highlight>, and{' '}
          <Highlight>Governing Law & Disputes</Highlight> — will continue to apply after your
          account is closed.
        </P>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Disclaimers & Limitation of Liability',
    content: (
      <>
        <P>
          The Service is provided <Highlight>"as is" and "as available,"</Highlight> without
          warranties of any kind, whether express or implied, including warranties of
          merchantability, fitness for a particular purpose, or non-infringement. We do not
          guarantee the Service will be uninterrupted, error-free, or completely secure.
        </P>
        <P>
          To the fullest extent permitted by law, {APP_NAME} and its operators will not be liable
          for any indirect, incidental, special, consequential, or punitive damages, or any loss of
          data, profits, or goodwill, arising from your use of — or inability to use — the Service,
          including any injury sustained while performing exercises tracked, suggested, or displayed
          through the Service.
        </P>
        <P>
          Where liability cannot be fully excluded under applicable law, our total liability to you
          for any claim arising from these Terms or the Service is limited to the greater of (a) the
          amount you paid us in the 12 months before the claim, or (b) a nominal amount, to the
          extent permitted by law.
        </P>
      </>
    ),
  },
  {
    id: 'indemnification',
    title: 'Indemnification',
    content: (
      <>
        <P>
          You agree to defend, indemnify, and hold harmless {APP_NAME} and its operators from any
          claims, damages, losses, or expenses (including reasonable legal fees) arising from: your
          violation of these Terms, your User Content, your violation of any law or third-party
          right, or your use of the Service — including any injury or harm arising from exercise you
          performed based on content in the app.
        </P>
      </>
    ),
  },
  {
    id: 'governing-law',
    title: 'Governing Law & Disputes',
    content: (
      <>
        <P>
          These Terms are governed by the laws of{' '}
          <Placeholder>PLACEHOLDER — governing law jurisdiction not yet finalized</Placeholder>,
          without regard to conflict-of-law principles. A single governing jurisdiction is required
          for these Terms to be enforceable — this will typically be the jurisdiction where{' '}
          {APP_NAME} is legally registered once that is finalized. This section should be completed
          before the Service is publicly launched.
        </P>
        <P>
          Before filing a formal claim, we encourage you to contact us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#5227FF] hover:underline">
            {CONTACT_EMAIL}
          </a>{' '}
          so we can try to resolve the issue informally.
        </P>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to These Terms',
    content: (
      <>
        <P>
          We may update these Terms from time to time. When we do, we will update the{' '}
          <Highlight>Last updated</Highlight> date at the top of this page. For significant changes,
          we will notify you via email or an in-app notice.
        </P>
        <P>
          Continuing to use {APP_NAME} after changes are posted constitutes your acceptance of the
          updated Terms. If you do not agree to the updated Terms, you should stop using the Service
          and may delete your account.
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
          If you have any questions about these Terms of Use, please reach out to us:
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

function TermsOfUsePage() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  // On mobile we use an accordion; on desktop a sidebar
  const [openMobile, setOpenMobile] = useState<string | null>(SECTIONS[0].id);

  const activeSection = SECTIONS.find(s => s.id === activeId)!;

  return (
    <>
    <Helmet>
  <title>Terms of Use | Strive Space</title>
  <meta name="description" content="Read the Strive Space Terms of Use to understand the rules for using our fitness tracking platform, including subscriptions, user content, and liability." />
  <link rel="canonical" href="https://strivespace.netlify.app/terms-of-use" />
  {/* Instruct search engines not to index this page, but allow them to follow links on it */}
  <meta name="robots" content="noindex, follow" />
</Helmet>
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start gap-4 mb-10">
          <div className="bg-[#5227FF]/20 border border-[#5227FF]/30 rounded-xl p-3 shrink-0 mt-1">
            <FileText className="w-6 h-6 text-[#5227FF]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Terms of Use</h1>
            <p className="text-gray-500 text-sm mt-1">Last updated: {LAST_UPDATED}</p>
            <p className="text-gray-400 text-sm mt-2 max-w-xl">
              The rules for using {APP_NAME} — plainly stated, and paired with our{' '}
              <a href="/privacy-policy" className="text-[#5227FF] hover:underline">
                Privacy Policy
              </a>.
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

export default TermsOfUsePage;