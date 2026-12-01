
// ====================================
// components/landing/FeaturesSection.tsx
// ====================================
import Carousel from '../ui/Carousel';
//import { FiFileText } from 'react-icons/fi';
import AnalyticsCharts from '../../assets/AnalyticsChart.webp';
import { useState, useEffect } from 'react';
import { Repeat, TrendingUp, Dumbbell, Users, Trophy } from 'lucide-react';


 function FeaturesSection () {
  const carouselItems = [
    {
      id: 1,
      title: 'See Your Progress, Not Just Feel It',
      description: "Visual volume charts and muscle group breakdowns.",
      icon: <TrendingUp className="h-[16px] w-[16px] text-white" />,
      backgroundImage: AnalyticsCharts,
      opacity: 70,
      aspectRatio:'4:3'
    },
    {
      id: 2,
      title: 'Every PR. Automatically Captured',
      description: 'Strive Space automatically detects your personal records. ',
      icon: <Trophy className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 50,
      aspectRatio:'4:3'
    },
    {
      id: 3,
      title: 'Train Smarter Down to the Muscle',
      description: 'Track 24 individual muscles across 9 groups.',
      icon: <Dumbbell className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 50,
      aspectRatio:'4:3'
    },
    {
      id: 4,
      title: 'Your Best Workouts, Ready to Repeat',
      description: 'Save any workout as a template and launch your next session in seconds.',
      icon: <Repeat className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 50,
      aspectRatio:'4:3'
    },
    {
      id: 5,
      title: "Progress Hits Different When It's Shared",
      description: 'Celebrate milestones, and stay accountable with a community that trains like you do.',
      icon: <Users className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 50,
      aspectRatio:'4:3'
    }
  ];
  const useResponsiveCarousel = () => {
      const [width, setWidth] = useState(0);
      useEffect(() => {
      const handleResize = () => {
        const vw = window.innerWidth;
        // Mobile: 90% of viewport, Desktop: fixed 450px
        setWidth(vw < 768 ? vw * 0.9 : 450);
      };
  
      handleResize(); // Initial
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);
      return { width };
    };
  return (
    <section id="features" className="py-32 bg-[#0a0a0f] relative">
            {/* blur effect */ }
                  <div className="absolute top-[20%] right-[10%] w-[300px] h-[500px] bg-gradient-to-b from-purple-600 to-transparent blur-[120px] opacity-30 pointer-events-none" />

            <div className='flex flex-col items-center justify-center text-center'>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent py-4">
                          Everything You Need to Own Your Progress
            </h2>
            <p className="text-lg sm:text-xl text-gray-400 pb-5 md:pb-12">
            Powerful tools designed for serious athletes
          </p>
          <div className='flex flex-row '>
            <div className='flex-1 flex items-center justify-center'>
            <Carousel 
            items={carouselItems}
            baseWidth={useResponsiveCarousel().width}
            autoplay
            autoplayDelay={2000}
            pauseOnHover={false}
            loop
            round={!true}
            theme='dark'
            />
            </div>
            <div className='hidden md:flex md:items-center md:justify-center md:px-10 md:flex-1'>
            <p className='hidden md:block md:text-3xl md:flex-1 md:text-white md:justify-start md:items-start md:text-left md:leading-snug'>
              <p>

              Stop guessing. 
              </p>
              <p>

              Start knowing exactly how strong you're getting.
              </p>
              </p>
            </div>
            </div>
            </div>
            </section>
  );
};
export default FeaturesSection;