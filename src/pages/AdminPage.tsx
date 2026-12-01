import { useState } from 'react';
import { Shield, UserCheck, AtSign, Users, BarChart2, Flag, Settings } from 'lucide-react';
import UsernameChangeRequests from '../components/admin/UsernameChangeRequests';
import Footer from '../components/layout/Footer';
import { Helmet } from 'react-helmet-async';
// ─── Tool registry ────────────────────────────────────────────────
// Add a new admin tool by appending to this array — no other changes needed.
const ADMIN_TOOLS = [
  {
    id: 'username-requests',
    label: 'Username Requests',
    icon: AtSign,
    component: <UsernameChangeRequests />,
  },
  {
    id: 'verification-requests',
    label: 'Verification Requests',
    icon: UserCheck,
    component: <div className="text-gray-400 text-sm">Verification requests — coming soon.</div>,
  },
  {
    id: 'user-management',
    label: 'User Management',
    icon: Users,
    component: <div className="text-gray-400 text-sm">User management — coming soon.</div>,
  },
  {
    id: 'reports',
    label: 'Reports & Flags',
    icon: Flag,
    component: <div className="text-gray-400 text-sm">Reports & flags — coming soon.</div>,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart2,
    component: <div className="text-gray-400 text-sm">Analytics — coming soon.</div>,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    component: <div className="text-gray-400 text-sm">Admin settings — coming soon.</div>,
  },
];

function AdminPage() {
  const [activeId, setActiveId] = useState(ADMIN_TOOLS[0].id);

  const activeTool = ADMIN_TOOLS.find(t => t.id === activeId)!;

  return (
    <>
     {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-7xl mx-auto px-4 py-8 md:mt-8">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Shield className="w-7 h-7 text-[#5227FF]" />
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>

        <div className="flex flex-col md:flex-row gap-6">

          {/* ── Sidebar ── */}
          <aside className="md:w-56 shrink-0">
            <nav className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden">
              {ADMIN_TOOLS.map((tool) => {
                const Icon = tool.icon;
                const isActive = tool.id === activeId;
                return (
                  <button
                    key={tool.id}
                    onClick={() => setActiveId(tool.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors
                      ${isActive
                        ? 'bg-[#5227FF]/20 text-white border-l-2 border-[#5227FF]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent'
                      }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tool.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* ── Main content ── */}
          <section className="flex-1 bg-[#1a1a2e] border border-gray-800 rounded-xl p-6 min-h-[400px]">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              {(() => { const Icon = activeTool.icon; return <Icon className="w-5 h-5 text-[#5227FF]" />; })()}
              {activeTool.label}
            </h2>
            {activeTool.component}
          </section>

        </div>
      </div>
      <Footer />
    </div>
    </>
  );
}

export default AdminPage;