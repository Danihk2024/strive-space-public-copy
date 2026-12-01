import { Link } from 'lucide-react';
import InstagramLucide from '../ui/Instagram';
import {  NavLink } from 'react-router-dom';
import logo from '../../assets/logo-blue.webp';
function Footer() {

  return (
    <footer className="text-white py-6  bottom-0 w-full bg-black/40 z-50">
  <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
    
    {/* Logo */}
    <div className='flex items-center gap-2 shrink-0'>
      <img src={logo} alt="logo" className="h-auto w-24" />
      <p className='text-xl font-bold bg-gradient-to-br from-blue-500 to-purple-600 bg-clip-text text-transparent hidden sm:block'>
        Strive Space
      </p>
    </div>

    {/* Columns */}
    <div className="flex flex-row gap-10 md:gap-16 text-center md:text-left">
      <div className="flex flex-col gap-1">
        <p className='text-gray-300 font-semibold text-sm uppercase tracking-wide mb-1'>Product</p>
        <NavLink to="/features" className='text-gray-400 text-sm hover:text-blue-400'>Features</NavLink>
        <NavLink to="/subscription-plans" className='text-gray-400 text-sm hover:text-blue-400'>Pricing</NavLink>
        <NavLink to="/releases" className='text-gray-400 text-sm hover:text-blue-400'>Releases</NavLink>

      </div>

      <div className="flex flex-col gap-1">
        <p className='text-gray-300 font-semibold text-sm uppercase tracking-wide mb-1'>Company</p>
        <NavLink to="/about-us" className='text-gray-400 text-sm hover:text-blue-400'>About</NavLink>
        <NavLink to="/news" className='text-gray-400 text-sm hover:text-blue-400'>News</NavLink>
        <NavLink to="/privacy" className='text-gray-400 text-sm hover:text-blue-400'>Privacy Policy</NavLink>
        <NavLink to="/terms" className='text-gray-400 text-sm hover:text-blue-400'>Terms of Use</NavLink>

      </div>

      <div className="flex flex-col gap-1">
        <p className='text-gray-300 font-semibold text-sm uppercase tracking-wide mb-1'>Support</p>
        <NavLink to="/about-us" className='text-gray-400 text-sm hover:text-blue-400'>Help</NavLink>
        {/* mailto keeps the icon because it's genuinely different from a page link */}
        <a href="mailto:strivespaceapp@gmail.com" className='text-gray-400 text-sm hover:text-blue-400 flex items-center gap-1 justify-center md:justify-start'>
           Contact Us
        </a>
      </div>
    </div>
  </div>

  <div className="border-t border-gray-700 my-6 mx-auto max-w-7xl" />

  <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row-reverse justify-between items-center gap-4">
    <div className="flex gap-6">
      <a href="https://instagram.com/strive.space" target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-2 hover:text-pink-400 text-sm">
        <InstagramLucide /> Instagram
      </a>
      <a href="https://instagram.com/strive.space" target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-2 hover:text-blue-400 text-sm">
        <Link size={18} /> Mock link
      </a>
    </div>
    <p className="text-sm text-gray-300">
      &copy; {new Date().getFullYear()} Strive Space. All rights reserved.
    </p>
  </div>
</footer>
  );
}
export default Footer;