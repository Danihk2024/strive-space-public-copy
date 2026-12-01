// ====================================
// pages/LandingPage.tsx - MAIN COMPONENT
// ====================================
import React from 'react';
import { LandingPageData } from '../data/landingPageData';
// Import your custom components
import Footer from '../components/layout/Footer';
import { HeroSection } from '../components/landing/HeroSection';
import  FeaturesSection from '../components/landing/FeaturesSection';
//seo head to set title and description for better search engine optimization
import  SEOHead  from '../components/seo/SEOHead';
// Lazy load sections for better performance
const BenefitsSection = React.lazy(() => import('../components/landing/BenefitsSection'));
const HowItWorksSection = React.lazy(() => import('../components/landing/HowItWorksSection'));
const CTASection = React.lazy(() => import('../components/landing/CTASection'));
const TestimonialsSection = React.lazy(() => import('../components/landing/TestimonialsSection'));
const PricingSection = React.lazy(() => import('../components/landing/PricingSection'));

const LandingPage: React.FC = () => {
  const handleGetStarted = () => {
    // Navigate to signup or your desired action
    window.location.href = '/workout';
  };

  const handleLearnMore = () => {
    // Scroll to features
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };
  
  


  
  return (<>
    <SEOHead
        title="Smart Workout Tracker"
        description="Track workouts, analyze volume, monitor PRs, and follow your fitness community. Strive Space is the smart workout tracker for serious athletes."
        canonical="/"
      />
    <div className=" text-white overflow-x-hidden">

      {/* Hero Section */}
      <HeroSection 
        data={LandingPageData.hero}
        onGetStarted={handleGetStarted}
        onLearnMore={handleLearnMore}
      />

      {/* Features Section */}
          <FeaturesSection />


      {/* How It Works Section */}
      <HowItWorksSection steps={LandingPageData.howItWorks} />

      {/* Benefits Section */}
      <BenefitsSection benefits={LandingPageData.benefits} />

      {/* Testimonials Section */}
      <TestimonialsSection testimonials={LandingPageData.testimonials} />

      {/* Pricing Section */}
      <PricingSection 
        plans={LandingPageData.pricing}
        onSelectPlan={(plan) => console.log('Selected plan:', plan)}
      />

      {/* CTA Section */}
      <CTASection onGetStarted={handleGetStarted} />

      {/* Your Custom Footer */}
      <Footer />
    </div>
    </>
  );
};

export default LandingPage;