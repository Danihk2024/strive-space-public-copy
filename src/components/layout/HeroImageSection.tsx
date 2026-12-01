import Button from '../ui/Button';

import { useNavigate } from 'react-router-dom';

// HeroImageSection.tsx - Responsive version
interface HeroImageSectionProps {
  title: React.ReactNode;
  imageUrl: string;
  tagline: string;
  children?: React.ReactNode;
}

export default function HeroImageSection({ title, imageUrl, tagline, children }: HeroImageSectionProps) {
  const navigate = useNavigate();

  return (
    <section className="relative w-full min-h-[70vh] md:min-h-[80vh] lg:h-screen flex items-center py-8 md:pb-12 md:pt-0">
      <div className="grid grid-cols-1 md:grid-cols-3 w-full h-full gap-6 md:gap-8 lg:gap-12 px-4 md:px-8 lg:px-12">
        
        {/* Text block - Responsive layout */}
        <div className="flex flex-col md:col-span-1 justify-center items-center md:items-start text-center md:text-left space-y-4 sm:space-y-6 z-10 order-2 md:order-1">
          <h1 className="text-white text-3xl sm:text-4xl md:text-4xl lg:text-5xl xl:text-6xl font-bold max-w-md drop-shadow-2xl">
            {title}
          </h1>
          <h2 className="text-white/90 text-lg sm:text-xl md:text-xl lg:text-2xl max-w-md drop-shadow-lg">
            {tagline}
          </h2>
          
          {/* Buttons - Responsive sizing */}
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
  <Button
    onClick={() => navigate('/signup')}
    className="bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-full font-semibold py-2.5 sm:py-3 px-6 sm:px-8  hover:from-blue-500 hover:to-purple-600 transition-all hover:scale-105 shadow-lg text-sm sm:text-base w-full sm:w-auto"
  >
    Get Started
  </Button>
            <Button
              onClick={() => {
                const element = document.getElementById('why-us');
                element?.scrollIntoView({ behavior: 'smooth' });
              }} 
              className="border-2 border-white text-white font-semibold py-2.5 sm:py-3 px-6 sm:px-8 rounded-full hover:bg-white hover:text-black transition-all hover:scale-105 shadow-lg text-sm sm:text-base w-full sm:w-auto"
            >
              Learn more
            </Button>
          </div>
        </div>

        {/* Image block - Responsive sizing and positioning */}
        <div className="flex items-center justify-center md:col-span-2 order-1 md:order-2">
          <img 
            src={imageUrl} 
            alt="Hero object" 
            className="max-h-[40vh] sm:max-h-[50vh] md:max-h-[60vh] lg:max-h-screen w-auto object-contain drop-shadow-2xl"
          />
        </div>
      </div>

      {/* Child content - Positioned at bottom */}
      {children && (
        <div className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2 z-20">
          {children}
        </div>
      )}
    </section>
  );
}