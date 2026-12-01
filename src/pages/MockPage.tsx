
// ====================================
// pages/LandingPage.tsx - MAIN COMPONENT
// ====================================

// Import your custom components
import { FiFileText } from 'react-icons/fi';
import Footer from '../components/layout/Footer';
import ModernAppNavbar from '../components/layout/ModernAppNavbar';
import Carousel from '../components/ui/Carousel';
import Stepper, { Step } from '../components/ui/Stepper';
import { useState } from 'react';

function MockPage() {
  const carouselItems = [
    {
      id: 1,
      title: 'Text Animations',
      description: 'Cool text animations for your projects.',
      icon: <FiFileText className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 70,
      aspectRatio:'16:9'
    },
    {
      id: 2,
      title: 'Animations',
      description: 'Smooth animations for your projects.',
      icon: <FiFileText className="h-[16px] w-[16px] text-white" />,
      backgroundImage: 'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
      opacity: 50,
      aspectRatio:'4:3'

    }
  ]
  const [name, setName] = useState('');

  return (
    <div className='flex flex-col items-center justify-center min-h-screen  '>
<ModernAppNavbar />
<div className='bg-[#0a0a0f] border-b-2 border-gray-700 text-white w-full pt-12'>

      <h2 className='text-3xl'>Carousel feature version 3.0:</h2>
    <div className=" overflow-x-hidden flex-1 mt-3 p-2 md:mt-12 md:p-6 rounded-lg shadow-md w-full flex flex-col items-center justify-center ">
      <Carousel 
      items={carouselItems}
      baseWidth={330}
    autoplay
    autoplayDelay={2000}
    pauseOnHover={false}
    loop
    round
    theme='dark'
      />
      </div>
      </div>

  <div className='p-6 bg-[#0a0a0f] text-white w-full border-b-2 border-gray-700'>
    <h2 className='text-3xl'>Stepper feature version 2.0:</h2>

<Stepper
  initialStep={5}
  onStepChange={(step) => {
    console.log(step);
  }}
  onFinalStepCompleted={() => console.log("All steps completed!")}
  backButtonText="Previous"
  nextButtonText="Next"
  finalButtonText="Finish"
  >
  <Step>
    <h2>Welcome to the React Bits stepper!</h2>
    <p>Check out the next step!</p>
  </Step>
  <Step>
    <h2>Step 2</h2>
    <img style={{ height: '100px', width: '100%', objectFit: 'cover', objectPosition: 'center -70px', borderRadius: '15px', marginTop: '1em' }} src="https://www.purrfectcatgifts.co.uk/cdn/shop/collections/Funny_Cat_Cards_640x640.png?v=1663150894" />
    <p>Custom step content!</p>
  </Step>
  <Step>
    <h2>How about an input?</h2>
    <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name?" />
  </Step>
  <Step>
    <h2>Final Step</h2>
    <p>You made it!</p>
  </Step>
  <Step>
    <h2>One more step?</h2>
    <p>Just to show you can have as many steps as you want!</p>
  </Step>
</Stepper>
  </div>

      <Footer />
    </div>
      
  );
};

export default MockPage;