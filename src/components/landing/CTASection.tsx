
// components/landing/CTASection.tsx
// ====================================
import React from 'react';

interface CTASectionProps {
  onGetStarted?: () => void;
}

 const CTASection: React.FC<CTASectionProps> = ({ onGetStarted }) => {
  return (
    <section className="py-32 bg-gradient-to-br from-blue-500/10 to-purple-600/10 relative">
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(10,10,15,0.7)] to-[rgba(10,10,15,0.9)]" />
      
      {/* Blur Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 text-center relative z-10" data-aos="fade-up">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-white">
          Your Next PR Is Already Waiting
        </h2>
        <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          Start now. No excuses.
        </p>
        <button
          onClick={onGetStarted}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-12 py-4 rounded-full text-lg font-bold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300"
        >
          Start Tracking  
        </button>
        <p className="text-gray-400 md:mt-6">
          Join a growing community of athletes 
who take their progress seriously
        </p>
      </div>
    </section>
  );
};
export default CTASection;