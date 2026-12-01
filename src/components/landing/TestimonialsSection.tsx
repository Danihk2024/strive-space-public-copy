// components/landing/TestimonialsSection.tsx
// ====================================
import React from 'react';
import { Star } from 'lucide-react';
import type { Testimonial } from '../../types/landingPage.types';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

 const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  return (
    <section id="testimonials" className="py-32 bg-[#14141f]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent py-4">
            Loved by Athletes Worldwide
          </h2>
          <p className="text-lg sm:text-xl text-gray-400">
            See what our community has to say
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-[#1a1a2e] border border-white/10 rounded-3xl p-8 transition-all duration-300 hover:border-purple-600 hover:shadow-lg hover:shadow-purple-600/20"
              data-aos="fade-up"
              data-aos-delay={index * 100}
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>

              {/* Text */}
              <p className="text-gray-400 leading-relaxed mb-6 italic">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="border-t border-white/10 pt-4">
                <div className="text-white font-semibold mb-1">
                  {testimonial.name}
                </div>
                <div className="text-sm text-gray-400">
                  {testimonial.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
export default TestimonialsSection;