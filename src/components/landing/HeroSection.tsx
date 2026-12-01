

// ====================================
// components/landing/HeroSection.tsx
// ====================================
import React, { useEffect } from 'react';
//import { Zap } from 'lucide-react';
import type { Hero } from '../../types/landingPage.types';
import AOS from 'aos';
import 'aos/dist/aos.css';

interface HeroSectionProps {
  data: Hero;
  onGetStarted?: () => void;
  onLearnMore?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ 
  data, 
  onGetStarted, 
  onLearnMore 
}) => {
  useEffect(() => {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true
    });
  }, []);

  return (
    <section 
      className="min-h-screen flex items-center justify-start px-6 py-10 md:py-30 md:px-3 relative bg-cover bg-center bg-fixed"
      
      data-aos="fade-up"
    >
      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(10,10,15,0.7)] to-[rgba(10,10,15,0.9)]" />
      
      {/* Blur Effect */}
      <div className="absolute top-[20%] left-[10%] w-[200px] h-[400px] bg-gradient-to-b from-blue-500 to-transparent blur-[100px] opacity-40 pointer-events-none" />

      {/* Content */}
      <div className="flex flex-col w-full md:ml-6 items-center text-center md:text-left md:items-start">

      <div className="max-w-4xl  relative z-10 md:ml-6">
        {/* Badge 
        <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 text-blue-500 px-5 py-2 rounded-full text-sm font-semibold mb-6">
          <Zap className="w-4 h-4" />
          Track Every Rep, Own Every Goal
        </div>
        */}

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl md:whitespace-pre-line font-extrabold leading-tight mb-6 bg-gradient-to-r from-white via-blue-500 to-purple-600 bg-clip-text text-transparent py-4 ">
          {data.title}
        </h1>

        {/* Description 
        <p className="text-lg sm:text-xl md:text-2xl text-gray-400 leading-relaxed mb-10 max-w-2xl mx-auto">
          {data.description}
        </p>
          */}

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center md:justify-start flex-wrap mb-16">
          <button 
            onClick={onGetStarted}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-12 py-4 rounded-full text-lg font-bold shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-1 transition-all duration-300"
          >
            Get Started
          </button>
          <button 
            onClick={onLearnMore}
            className="bg-transparent   text-white px-10 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-gray-900 hover:-translate-y-1 transition-all duration-300"
            >
           &rarr; Learn More
          </button>
        </div>
            </div>

        {/* Stats */}
        <div className="flex gap-12 justify-center md:justify-around flex-wrap md:w-full">
          {data.stats.map((stat, index) => (
            <div 
            key={index} 
              className="text-center"
              data-aos="zoom-in" 
              data-aos-delay={index * 100}
            >
              <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
                {stat.number}
              </div>
              <div className="text-sm text-gray-400 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
              </div>
    </section>
  );
};
