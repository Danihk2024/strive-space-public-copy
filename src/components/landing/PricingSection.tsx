// components/landing/PricingSection.tsx
// ====================================
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type{ PricingPlan } from '../../types/landingPage.types';

interface PricingSectionProps {
  plans: PricingPlan[];
  onSelectPlan?: (plan: PricingPlan) => void;
}

 const PricingSection: React.FC<PricingSectionProps> = ({ plans, onSelectPlan }) => {
  return (
    <section id="pricing" className="py-32 bg-[#0a0a0f] relative">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
            Choose Your Plan
          </h2>
          <p className="text-lg sm:text-xl text-gray-400">
            Flexible pricing for every fitness journey
          </p>
        </div>

        {/* Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`bg-[#1a1a2e] border rounded-3xl p-10 transition-all duration-300 relative ${
                plan.popular
                  ? 'border-blue-500 shadow-lg shadow-blue-500/30 scale-105'
                  : 'border-white/10 hover:border-blue-500/50'
              }`}
              data-aos="fade-up"
              data-aos-delay={index * 100}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-1.5 rounded-full text-xs font-semibold">
                  Most Popular
                </div>
              )}

              {/* Plan Info */}
              <h3 className="text-3xl font-bold mb-2 text-white">
                {plan.name}
              </h3>
              <p className="text-gray-400 mb-8">
                {plan.description}
              </p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, fIndex) => (
                  <li key={fIndex} className="flex items-center gap-3 text-gray-400">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <button
                onClick={() => onSelectPlan?.(plan)}
                className={`w-full py-4 rounded-full text-lg font-semibold transition-all duration-300 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/40 hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-1'
                    : 'bg-transparent border-2 border-white text-white hover:bg-white hover:text-gray-900'
                }`}
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default PricingSection;