// ModernAppNavbar.tsx - iPad Fixed (1024px breakpoint)
import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, User, House, LineChart, Settings, Dumbbell, Bell } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOut } from '@fortawesome/free-solid-svg-icons';
import { supabase } from '../../lib/supabaseClient';
import { useUser } from '../../context/userContext';
import { getSignedUrl } from '../../lib/getSignedUrl';
import SearchBar from '../features/profile/search/search';
import userDefaultimg from '../../assets/userDefaultimg.webp';

const ModernAppNavbar = () => {
  const navigate = useNavigate();
  const { userEmail, profile, userId } = useUser();
  const userName = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [profileimgUrl, setProfileImgUrl] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchProfileimg = async () => {
      if (userId) {
        const url = await getSignedUrl("user_images", 3600, userId);
        setProfileImgUrl(url);
      }
    };
    fetchProfileimg();
  }, [userId]);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (err) {
      console.error('Logout error:', err);
      alert('Failed to logout');
    }
  };

  const navLinks = [
    { href: '/profile', label: 'Profile' },
    { href: '/workout', label: 'Workouts' },
    { href: `/social/${userId}`, label: 'Social' },
    { href: '/events', label: 'Events' },
    { href: `/analytics/${userId}`, label: 'Progress' },
    { href: '/subscription-plans', label: 'Plans' },
    { href: '/about-us', label: 'About' }
  ];

  const userMenuLinks = [
    { href: '/', label: 'Home', icon: House },
    { href: '/profile', label: 'Profile', icon: User },
    { href: '/workout', label: 'Workouts', icon: Dumbbell },
    { href: `/analytics/${userId}`, label: 'Progress', icon: LineChart },
    { href: '/notifications', label: 'Notifications', icon: Bell },
    { href: '/settings', label: 'Settings', icon: Settings }
  ];

  return (
    <>
      <header 
        className={`fixed left-0 right-0 w-full z-[9998] px-3 transition-all duration-300 ${
          isScrolled ? 'top-3' : 'top-8'
        }`}
      >
        <div className="max-w-[1440px] mx-auto bg-[rgba(20,20,31,0.95)] backdrop-blur-xl rounded-[25px] px-6 py-3 flex items-center justify-between gap-6 shadow-[0_4px_16px_rgba(59,130,246,0.2)] border border-blue-500/30 transition-all duration-300 hover:shadow-[0_6px_24px_rgba(59,130,246,0.3)] hover:border-blue-500/50">
          
          {/* Logo */}
          <div 
            className="text-xl font-bold bg-gradient-to-br from-blue-500 to-purple-600 bg-clip-text text-transparent cursor-pointer transition-transform duration-200 hover:scale-105"
            onClick={() => navigate('/')}
          >
            Strive Space
          </div>

          {/* Desktop Navigation - Hidden on iPad and below (1024px) */}
          <nav className="hidden lg:flex items-center gap-4 flex-1 justify-center">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                onClick={() => navigate(link.href)}
                className={`cursor-pointer px-4 py-2 rounded-[20px] text-base font-medium transition-all duration-200 relative overflow-hidden group ${
                  window.location.pathname === link.href
                    ? 'text-blue-400 font-semibold'
                    : 'text-white hover:text-blue-400 hover:-translate-y-0.5'
                }`}
              >
                <span className="absolute inset-0 bg-white/10 rounded-[20px] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                <span className="relative z-10">{link.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Side: Search + User Menu */}
          <div className="flex items-center gap-4">
            {/* Search Bar - Hidden on small screens */}
            <div className="hidden sm:block">
              <SearchBar />
            </div>
            
            {/* User Avatar Menu */}
            <div className="relative">
              <button 
                className="border-4 border-blue-400/30 rounded-full p-0 cursor-pointer transition-all duration-300 hover:border-blue-400/60 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50 md:w-[50px] md:h-[50px]"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <img 
                  src={profileimgUrl || userDefaultimg}
                  alt="user photo"
                  className="w-10 h-10 md:w-10 md:h-10 rounded-full object-cover"
                />
              </button>

              {/* Dropdown Menu */}
              {isUserMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 z-[9998]"
                    onClick={() => setIsUserMenuOpen(false)}
                  />
                  
                  {/* Dropdown Content */}
                  <div className="absolute right-0 top-[calc(100%+12px)] w-[280px] bg-[rgba(20,20,31,0.98)] backdrop-blur-xl rounded-[20px] shadow-[0_8px_32px_rgba(59,130,246,0.3)] border border-blue-500/30 z-[9999] animate-slideDown">
                    {/* User Info */}
                    <div className="p-5 border-b border-white/10">
                      <div className="text-white text-base font-semibold mb-1">
                        {userName}
                      </div>
                      <div className="text-white/60 text-sm overflow-hidden text-ellipsis whitespace-nowrap" title={userEmail}>
                        {userEmail}
                      </div>
                    </div>
                    
                    {/* Menu Links */}
                    <div className="p-3">
                      {userMenuLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                          <NavLink
                            to={link.href}
                            onClick={() => {
                              setIsUserMenuOpen(false);
                            }}
                            className="flex items-center gap-3 px-4 py-3 text-white text-[15px] font-medium rounded-xl cursor-pointer transition-all duration-200 mb-1 hover:bg-blue-500/20 hover:translate-x-1"
                          >
                            <Icon className="w-5 h-5" />
                            {link.label}
                          </NavLink>
                        );
                      })}
                      
                      {/* Logout Button */}
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center gap-3 w-full px-4 py-3 bg-transparent border-none text-red-500 text-[15px] font-medium rounded-xl cursor-pointer transition-all duration-200 mt-2 hover:bg-red-500/10 hover:translate-x-1"
                      >
                        <FontAwesomeIcon icon={faSignOut} className="w-5 h-5" />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Button - Shows on iPad and below */}
            <button 
              className="lg:hidden p-2 text-white hover:text-blue-400 transition-colors hover:bg-white/10 rounded-lg"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu - Shows on iPad and below */}
      {isMobileMenuOpen && (
        <div 
          className="fixed left-3 right-3 top-[100px] lg:hidden bg-[rgba(20,20,31,0.98)] backdrop-blur-xl rounded-[20px] p-6 shadow-[0_8px_32px_rgba(59,130,246,0.3)] border border-blue-500/30 z-[9998] animate-slideDown"
        >
          {/* Mobile Search Bar */}
          <div className="mb-4 sm:hidden">
            <SearchBar />
          </div>
          
          {/* Mobile Nav Links */}
          {navLinks.map((link) => (
            <div
              key={link.href}
              onClick={() => {
                navigate(link.href);
                setIsMobileMenuOpen(false);
              }}
              className={`py-3 px-4 rounded-xl text-lg font-medium cursor-pointer transition-all duration-200 mb-2 hover:bg-blue-500/20 hover:translate-x-1 ${
                window.location.pathname === link.href
                  ? 'bg-blue-500/30 text-blue-400 font-semibold'
                  : 'text-white'
              }`}
            >
              {link.label}
            </div>
          ))}
        </div>
      )}

      {/* Styles */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease;
        }
        
        /* Tablet and Mobile adjustments - iPad (1024px) and below */
        @media (max-width: 1024px) {
          header {
            top: 0 !important;
            padding: 0 !important;
          }
          header > div {
            border-radius: 0 !important;
            border-left: none !important;
            border-right: none !important;
          }
        }

        /* Small mobile adjustments */
        @media (max-width: 640px) {
          .user-dropdown {
            right: -12px;
            width: calc(100vw - 40px);
            max-width: 320px;
          }
        }
      `}</style>
    </>
  );
};

export default ModernAppNavbar;