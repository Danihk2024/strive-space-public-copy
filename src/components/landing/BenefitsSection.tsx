// components/landing/BenefitsSection.tsx
// ====================================
import React from 'react';
import { CheckCircle2 } from 'lucide-react';

interface BenefitsSectionProps {
  benefits: string[];
}

 const BenefitsSection: React.FC<BenefitsSectionProps> = ({ benefits }) => {
  return (
    <section className="py-32 bg-[#0a0a0f]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div data-aos="fade-right">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-8 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent py-4">
              Why Athletes Choose Strive Space
            </h2>
            <ul className="space-y-5">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-3 text-gray-400">
                  <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Image */}
          <div data-aos="fade-left">
            <img 
              src="https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg"
              alt="Fitness tracking"
              className="w-full h-[500px] object-cover rounded-3xl shadow-lg shadow-blue-500/20"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;