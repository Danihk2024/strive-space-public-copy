import { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
//import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroImageSection from '../components/layout/HeroImageSection';
//import logo from '../assets/logo.jpg';
import wordLogo from '../assets/logo-word-blue.png';
import redwordlogo from '../assets/logo-word-red.png';
import greenwordlogo from '../assets/logo-word-green.png';
import {HeroSkeleton, SkeletonCard} from '../components/layout/skeleton/Skeleton';
import bgLogo from '../assets/logo-bg.jpg';
//import logoObject from '../assets/logo-no-bg.png';
import logoObject from '../assets/heroImg.png';
import { CheckCircle, Clock, Loader, XCircle } from 'lucide-react';
import 'aos/dist/aos.css';
import AOS from 'aos';
//import ModernNavbar from '../components/layout/ModernNavbar';



function HomePage() {
  const [loading, setLoading] = useState(true);
useEffect(() => {
    // Keep loading true for 2 seconds
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);

    // Cleanup if component unmounts
    return () => clearTimeout(timer);
  }, []);

  
  useEffect(() => {
  AOS.init({
    duration: 1000, // animation duration
    once: true,     // animate only once
  });
}, []);

  
  /*if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }*/

  return (
// Homepage - Fixed spacing only

        <div className="min-h-screen flex flex-col bg-cover bg-fixed bg-center" style={{backgroundImage: `url(${bgLogo})`}}>
  <div className="min-h-screen flex flex-col">
    
    {loading ? (
      
      <div className="flex-1 flex flex-col items-center justify-center w-full px-3 sm:px-4 md:px-8">
        <HeroSkeleton />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-6xl mt-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    ) : (
      <>
      {/**       <div className='fixed inset-0  bg-no-repeat bg-[length:100vw_auto] sm:bg-[length:80vw_auto] md:bg-[length:60vw_auto]  bg-center ' style={{ backgroundImage: `url(${bgLogo})`, backgroundAttachment: 'fixed',  backgroundPosition: 'center', backgroundSize: '100vw 100vh' }}></div>
*/}
        <div className='space-y-6 sm:space-y-8 md:space-y-10'>
          {/* Hero Section */}
          <div className=" px-3 py-3 pt-0 sm:px-4 ">
            <HeroImageSection
            title=
            { <> Welcome to{" "}<br></br> <span className="text-blue-500">S</span>trive{" "} <span className="text-purple-500">S</span>pace </> }              imageUrl={logoObject}    
              tagline="Where data meets discipline."
            />
          </div>

          {/* Main Content */}
          <div className="px-3 sm:px-4 md:px-8 text-white pb-12 sm:pb-16 md:pb-20">
            <div className="max-w-6xl mx-auto space-y-10 sm:space-y-12 md:space-y-16">
              
              {/* Highlights Section */}
              <div className="space-y-6 sm:space-y-8 bg-black/40 rounded-lg p-4 sm:p-5 md:p-6" data-aos="fade-up">
                <h1 className="text-center w-full text-2xl sm:text-3xl lg:text-4xl font-bold">⚠️🛠️ Highlights</h1>
                
                <div className='space-y-3 sm:space-y-4'>
                  {/* notification  - Completed */}
                  <div className='bg-black/40 bg-green-500/20 border-2 border-green-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row w-full items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Notification System
                        <CheckCircle className='inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className="text-xs sm:text-sm text-white/90 flex items-center gap-1 whitespace-nowrap">
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        11/1/2026 → 16/1/2026
                      </p>
                    </div>
                    <p className='text-sm sm:text-base'>We’ve implemented the "Get notifications" function, <span className='text-green-400 font-semibold'>further updates will follow</span>.</p>
                  </div>
                  {/*  vote -  */}
                  <div className='bg-black/40 bg-green-500/20 border-2 border-green-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row w-full items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                         Vote
                        <CheckCircle className='inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className="text-xs sm:text-sm text-white/90 flex items-center gap-1 whitespace-nowrap">
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        6/1/2026 → soon
                      </p>
                    </div>
                    <p className='text-sm sm:text-base'>bsir besaalkn aan options bkhsus features w ento betna2o. balke mnaamol telegram aw wpp grp lal app idk.</p>
                  </div>
                  {/*  bmi -  */}
                  <div className='bg-black/40 bg-green-500/20 border-2 border-green-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row w-full items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                         BMI function
                        <CheckCircle className='inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className="text-xs sm:text-sm text-white/90 flex items-center gap-1 whitespace-nowrap">
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        2/1/2026 → 6/1/2026
                      </p>
                    </div>
                    <p className='text-sm sm:text-base'>BMI function enabled and tested.</p>
                  </div>
{/** Pr record */}
                  <div className='bg-black/40 bg-green-500/20 border-2 border-green-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Pr Tracking 
                        <Loader className='animate-spin inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className='text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap'>
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        2/1/2026 → 22/1/2026
                      </p>
                    </div>
                    <div className='text-sm sm:text-base space-y-1'>
                      <p><span className='text-green-400 font-semibold'> Pr </span>functions are partially working. yaane l pr check w get pr chaghel rjeet tfalsaft w 7arkacht bil upsert pr so l klchi tracking type (distance, time-based) ymkn m chaghel.</p>
                    </div>
                  </div>
                  {/** tanstack query */}
                  <div className='bg-black/40 bg-yellow-500/20 border-2 border-yellow-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Day Streak
                        <Loader className='animate-spin inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className='text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap'>
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        23/1/2026 → pending
                      </p>
                    </div>
                    <div className='text-sm sm:text-base space-y-1'>
                      <p>The day streak feature is currently functional,
                         but it’s not behaving as intended.
                          The logic isn’t fully aligned with the expected design,
                           which means users may not see the correct streak count or progression.
                            We’ll need to review and adjust the implementation to ensure it reflects the intended behavior.                      </p>
                    </div>
                  </div>
                  {/* Progress Tracking - Pending */}
                  <div className='bg-black/40 bg-yellow-500/20 border-2 border-yellow-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row w-full items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Progress Tracking 
                        <Loader className='animate-spin inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className="text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap">
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        22/12/2025 → 6-7/1/2026
                      </p>
                    </div>
                    <p className='text-sm sm:text-base'> taariban sar fi tracking <span className='bg-green-500/20 border-2 border-green-500'>fikn tjrbo</span> bs m taazbo halkn bi dataset kbire laan baada in progress.</p>
                  </div>
                  {/* Payment Method - In Progress */}
                  <div className='bg-black/40 bg-red-500/20 border-2 border-red-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Payment method
                        <XCircle className='inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className='text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap'>
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        18/12/2025 → pending
                      </p>
                    </div>
                    <div className='text-sm sm:text-base space-y-1'>
                      <p>Payment method in progress → <span className='text-yellow-400 font-semibold'>Whish!!</span> badna neshtere l domain bil awwal fa la baad new year la naarf.</p>
                      <p><span className='text-yellow-400 font-semibold'>OMT</span> integration is on the roadmap. aam fkkr bs aamol la whish idk.</p>
                    </div>
                  </div>

                  {/**workout tracking */}
                   <div className='bg-black/40 bg-red-500/20 border-2 border-red-500 p-4 sm:p-5 md:p-6 w-full rounded-lg'>
                    <div className='flex flex-col sm:flex-row w-full items-start sm:items-center gap-2 sm:gap-4 pb-4 sm:pb-6'>
                      <p className='flex-1 text-lg sm:text-xl md:text-2xl font-semibold'>
                        Active Workout  
                        <XCircle className='inline-block ml-2 w-5 h-5 sm:w-6 sm:h-6'/>
                      </p>
                      <p className="text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap">
                        <Clock className='inline-block w-3 h-3 sm:w-4 sm:h-4'/>
                        26/12/2025 → pending
                      </p>
                    </div>
                    <p className='text-sm sm:text-base'>🚧osseta aawisa w bllsht dayyee bil codes min elleton :) .🚧</p>
                  </div>
                </div>
              </div>

              {/* Why Choose Section */}
              <div 
              id='why-us'
              className='space-y-6 sm:space-y-8 bg-black/40 p-4 sm:p-5 md:p-6 rounded-lg' data-aos="fade-up">
                <h1 className="text-center w-full text-2xl sm:text-3xl lg:text-4xl font-bold">
                  Why Choose Strive Space?
                </h1>
                <p className="text-center text-white/90 max-w-2xl mx-auto text-sm sm:text-base px-2">
                  Strive Space adapts to every fitness journey — whether you're starting out, pushing limits, 
                  balancing a busy schedule, or seeking community support.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-black">
                  <Card
                    data-aos="fade-up"
                    data-aos-delay="100"
                    className=''
                    variant='normal'
                    title="Start simple, stay consistent"
                    imgUrl="https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg"
                    text="Strive Space guides you step‑by‑step, helping you build habits without feeling overwhelmed."          
                  />
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="200"
                    className=' '
                    title="Push limits, track every gain"
                    imgUrl={redwordlogo}
                    text="Advanced progress charts and performance metrics keep you focused on breaking personal records."          
                  />
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="300"
                    className=''
                    title="Quick workouts that fit your schedule"
                    imgUrl={greenwordlogo}
                    text="Flexible routines and smart reminders make it easy to stay active, even on busy days."          
                  />
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="400"
                    className=''
                    title="Stay motivated with shared progress"
                    imgUrl={greenwordlogo}
                    text="Celebrate milestones together, stay accountable, and draw inspiration from your fitness community"          
                  />
                </div>
              </div>

              {/* Features Section */}
              <div id="features" className="space-y-6 sm:space-y-8 p-4 sm:p-5 md:p-6 bg-black/40 rounded-lg" data-aos="fade-up">
                <h1 className="text-center w-full text-2xl sm:text-3xl lg:text-4xl font-bold">
                  Features
                </h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-black">
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="100"
                    variant='normal'
                    title="Track Progress"
                    imgUrl={wordLogo}
                    text="Discover new exercises, track your progress, and stay motivated with Strive Space!"          
                  />
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="200"
                    title="Analytics"
                    imgUrl={redwordlogo}
                    text="View detailed analytics and insights about your fitness journey and achievements."          
                  />
                  <Card 
                    data-aos="fade-up"
                    data-aos-delay="300"
                    title="Community"
                    imgUrl={greenwordlogo}
                    text="Connect with other fitness enthusiasts and share your progress with the community."          
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    )}

    <Footer />
  </div>
</div>



  );
}

export default HomePage;