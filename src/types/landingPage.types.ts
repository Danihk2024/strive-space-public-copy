// ====================================
// types/landingPage.types.ts
// ====================================
import type { ReactNode } from 'react';

export interface HeroStat {
  number: string;
  label: string;
}

export interface Hero {
  title: string;
  description: string;
  stats: HeroStat[];
}

export interface Feature {
  icon: ReactNode;
  title: string;
  description: string;
  image: string;
}

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
}

export interface Testimonial {
  name: string;
  role: string;
  text: string;
}

export interface PricingPlan {
  name: string;
  description: string;
  features: string[];
  popular: boolean;
}

export interface MockData {
  hero: Hero;
  features: Feature[];
  howItWorks: HowItWorksStep[];
  benefits: string[];
  testimonials: Testimonial[];
  pricing: PricingPlan[];
}


