
// ====================================
// data/mockData.tsx zap declared but never used in lucide
// ====================================
import { BarChart3 , Target, TrendingUp } from 'lucide-react';
import type { MockData } from '../types/landingPage.types';
import AdvancedAnalytics from '../assets/AnalyticsChart.webp';

export const LandingPageData: MockData = {
  hero: {
    title: "Track Every Rep,\n Own Every Goal",
    description: "From your first workout to your heaviest lift — Strive Space tracks every step of your fitness journey.",
    //track every step, break every record.
    //Track workouts, analyze progress, and achieve your goals with the most comprehensive fitness platform.
    stats: [
      { number: "100+", label: "Exercises Available" },
      { number: "9", label: "Muscle Groups Covered" },
      { number: "24", label: "Muscles Tracked" }
    ]
  },
  features: [
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Advanced Analytics",
      description: "Deep insights into your performance with comprehensive charts and metrics.",
      image: AdvancedAnalytics
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Goal Tracking",
      description: "Set and achieve your fitness goals with smart progress tracking.",
      image: "https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Progress Monitoring",
      description: "Watch your improvements over time with detailed progress reports.",
      image: "https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg"
    }
  ],
  howItWorks: [
    {
      step: "01",
      title: "Set Up in Seconds ",
      description: "Create your profile, set your weight, and pick your training focus. You're ready to log your first workout before your warm-up is done."
    },
    {
      step: "02",
      title: "Log Your Workouts",
      description: "Choose from 100+ exercises across 9 muscle groups. Strive Space automatically tracks your volume, detects PRs, and saves your progress in real time."
    },
    {
      step: "03",
      title: "Analyze & Improve",
      description: "Your charts, personal records, and muscle breakdowns update after every session. So you always know exactly how much stronger you're getting."
    }
  ],
  /*benefits: [
    "Comprehensive workout tracking with detailed metrics",
    "Real-time progress analytics and insights",
    "Personalized recommendations based on your data",
    "Social features to stay motivated with friends",
    "Cross-platform sync across all your devices"
  ],*/
  benefits: [
  "Never lose a PR, every milestone is saved automatically",
  "Visual progress insights through charts and analytics",
  "Engaging social features to connect and stay motivated",
  "Motivational events designed to keep you on track",
  "Build consistency, not just motivation. Because showing up matters more than feeling ready"
],

  testimonials: [
    {
      name: "Sarah Johnson",
      role: "Professional Athlete",
      text: "This app completely changed how I approach training. The analytics are game-changing!"
    },
    {
      name: "Mike Chen",
      role: "Fitness Enthusiast",
      text: "Best fitness tracker I've ever used. Simple, powerful, and motivating."
    },
    {
      name: "Emma Williams",
      role: "Personal Trainer",
      text: "I recommend this to all my clients. The progress tracking is incredible."
    }
  ],
  pricing: [
    {
      name: "Free",
      description: "Perfect for getting started",
      features: [
        "22 workouts per month",
        "Basic analytics (2 months history)",
        "PR detection",
        "Community support"
      ],
      popular: false
    },
    {
      name: "Pro",
      description: "For serious athletes",
      features: [
        "Unlimited workout tracking",
        "Full analytics (12 months history)",
        "Weekly & yearly filters",
        "Priority support",
        "Everything in Free"
      ],
      popular: true
    },
    {
      name: "Diamond",
      description: "Coming Soon ",
      features: [
        "Everything in Pro",
        "Something big is coming soon",
        "Join the waitlist to be the first to know",
      ],
      popular: false
    }
  ]
};
