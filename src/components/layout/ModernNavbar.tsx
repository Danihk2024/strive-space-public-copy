import  { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const ModernNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#testimonials', label: 'Testimonials' },
    { href: '#pricing', label: 'Pricing' }
  ];

  return (
    <>
      <style>{`
        .modern-navbar {
          position: fixed;
          top: 32px;
          left: 0;
          right: 0;
          width: 100%;
          z-index: 9998;
          padding: 0 12px;
          transition: all 0.3s ease;
        }

        .modern-navbar.scrolled {
          top: 12px;
        }

        .nav-container {
          max-width: 1440px;
          margin: 0 auto;
          background: rgba(20, 20, 31, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 25px;
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
          border: 1px solid rgba(59, 130, 246, 0.3);
          transition: all 0.3s ease;
        }

        .nav-container:hover {
          box-shadow: 0 6px 24px rgba(59, 130, 246, 0.3);
          border-color: rgba(59, 130, 246, 0.5);
        }

        .nav-logo {
          font-size: 20px;
          font-weight: 700;
          color: white;
          text-decoration: none;
          background: linear-gradient(135deg, #3b82f6, #9333ea);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          transition: transform 0.2s ease;
        }

        .nav-logo:hover {
          transform: scale(1.05);
        }

        .nav-menu {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .nav-link {
          color: white;
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
          padding: 8px 16px;
          border-radius: 20px;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }

        .nav-link::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.1);
          transform: scaleX(0);
          transition: transform 0.3s ease;
          border-radius: 20px;
        }

        .nav-link:hover::before {
          transform: scaleX(1);
        }

        .nav-link:hover {
          color: #3b82f6;
          transform: translateY(-2px);
        }

        .nav-cta-button {
          background: linear-gradient(135deg, #3b82f6, #9333ea);
          color: white;
          border: none;
          border-radius: 20px;
          padding: 10px 24px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
          position: relative;
          overflow: hidden;
        }

        .nav-cta-button::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }

        .nav-cta-button:hover::before {
          width: 300px;
          height: 300px;
        }

        .nav-cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .nav-cta-button:active {
          transform: translateY(0);
        }

        .mobile-menu-button {
          display: none;
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .mobile-menu-button:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .mobile-menu {
          display: none;
          position: fixed;
          top: 100px;
          left: 12px;
          right: 12px;
          background: rgba(20, 20, 31, 0.98);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(59, 130, 246, 0.3);
          border: 1px solid rgba(59, 130, 246, 0.3);
          animation: slideDown 0.3s ease;
        }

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

        .mobile-menu.open {
          display: block;
        }

        .mobile-nav-link {
          display: block;
          color: white;
          text-decoration: none;
          font-size: 18px;
          font-weight: 500;
          padding: 12px 16px;
          border-radius: 12px;
          margin-bottom: 8px;
          transition: all 0.2s ease;
        }

        .mobile-nav-link:hover {
          background: rgba(59, 130, 246, 0.2);
          transform: translateX(4px);
        }

        .mobile-cta-button {
          width: 100%;
          margin-top: 16px;
          background: linear-gradient(135deg, #3b82f6, #9333ea);
          color: white;
          border: none;
          border-radius: 12px;
          padding: 14px 24px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .mobile-cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        @media (max-width: 768px) {
          .modern-navbar {
            top: 0;
            padding: 0;
          }

          .nav-container {
            border-radius: 0;
            border-left: none;
            border-right: none;
          }

          .nav-menu {
            display: none;
          }

          .mobile-menu-button {
            display: block;
          }
        }

        @media (max-width: 480px) {
          .nav-logo {
            font-size: 18px;
          }

          .nav-container {
            padding: 12px 16px;
          }
        }
      `}</style>

      <header className={`modern-navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <a href="/" className="nav-logo">
            Strive Space
          </a>

          {/* Desktop Navigation */}
          <nav className="nav-menu">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="nav-link">
                {link.label}
              </a>
            ))}
            <button 
              className="nav-cta-button"
              onClick={() => window.location.href = '/signup'}
            >
              Get Started
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="mobile-menu-button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <a 
              key={link.href} 
              href={link.href} 
              className="mobile-nav-link"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <button 
            className="mobile-cta-button"
            onClick={() => {
              window.location.href = '/signup';
              setIsMobileMenuOpen(false);
            }}
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Demo Content */}
        
    </>
  );
};

export default ModernNavbar;