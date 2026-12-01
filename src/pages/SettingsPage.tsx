import Footer from '../components/layout/Footer';
import { useUser } from '../context/userContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Mail, LogOut, Trash2, ChevronRight, Shield, Bell, Palette, Settings } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
function SettingsPage() {
  const { userEmail, profile } = useUser();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogOut = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <>
     {    // every authenticated page 
    }<Helmet>
      <meta name="robots" content="noindex, nofollow" />
    </Helmet>
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start gap-4 mb-10">
          <div className="bg-[#5227FF]/20 border border-[#5227FF]/30 rounded-xl p-3 shrink-0 mt-1">
            <Settings className="w-6 h-6 text-[#5227FF]" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Settings</h1>
            <p className="text-gray-400 text-sm mt-2">
              Manage your account, preferences, and privacy.
            </p>
          </div>
        </div>

        <div className="space-y-4">

          {/* ── Account ── */}
          <div className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Account</h2>
            </div>

            <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-800">
              <User className="w-4 h-4 text-gray-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-0.5">Name</p>
                <p className="text-white text-sm font-medium truncate">
                  {profile?.first_name} {profile?.last_name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-800">
              <Mail className="w-4 h-4 text-gray-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 mb-0.5">Email</p>
                <p className="text-white text-sm font-medium truncate">{userEmail}</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/profile')}
              className="flex items-center justify-between w-full px-6 py-4 text-sm text-[#5227FF] hover:bg-[#5227FF]/10 transition-colors group"
            >
              <span className="font-medium">Edit Profile</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* ── Preferences ── */}
          <div className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Preferences</h2>
            </div>

            <button className="flex items-center justify-between w-full px-6 py-4 border-b border-gray-800 hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-300">Notifications</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
            </button>

            <button className="flex items-center justify-between w-full px-6 py-4 border-b border-gray-800 hover:bg-white/5 transition-colors group">
              <div className="flex items-center gap-3">
                <Palette className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-300">Appearance</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
            </button>

            <button
              onClick={() => navigate('/privacy')}
              className="flex items-center justify-between w-full px-6 py-4 hover:bg-white/5 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-300">Privacy Policy</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" />
            </button>
          </div>

          {/* ── Danger zone ── */}
          <div className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-xs font-semibold text-red-500 uppercase tracking-wide">Danger Zone</h2>
            </div>

            <button
              onClick={handleLogOut}
              disabled={loggingOut}
              className="flex items-center gap-3 w-full px-6 py-4 border-b border-gray-800 text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium">
                {loggingOut ? 'Logging out…' : 'Log Out'}
              </span>
            </button>

            {/* TODO: wire up your delete account handler */}
            <button
              onClick={() => { /* your delete account handler */ }}
              className="flex items-center gap-3 w-full px-6 py-4 text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium">Delete Account</span>
            </button>
          </div>

        </div>
      </div>
      <Footer />
    </div>
    </>
  );
}

export default SettingsPage;