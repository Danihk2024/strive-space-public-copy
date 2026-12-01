import Footer from '../components/layout/Footer';
import { ShieldCheck, Heart, Eye, Users, Lightbulb } from "lucide-react";
import 'aos/dist/aos.css';
import AOS from 'aos';
import { useEffect } from "react";
import { Helmet } from 'react-helmet-async';

function AboutUsPage() {
    useEffect(() => {
  AOS.init({
    duration: 800, // animation duration
    once: true,     // animate only once
  });
}, []);
    return (
<>
<Helmet>
  <title>About Us | Strive Space</title>
  <meta name="description" content="Learn about Strive Space and our mission to make fitness tracking smarter and more social." />
  <link rel="canonical" href="https://strivespace.netlify.app/about-us" />
  <meta property="og:title" content="About Us | Strive Space" />
  <meta property="og:description" content="Learn about Strive Space and our mission to make fitness tracking smarter and more social." />
  <meta property="og:url" content="https://strivespace.netlify.app/about-us" />
  <meta property="og:image" content="https://strivespace.netlify.app/logo-blue.png" />
</Helmet>
  <main className="flex-1 px-3 sm:px-4 md:px-6 py-4 sm:py-6 max-w-5xl mx-auto w-full mt-4 sm:mt-6 space-y-4 sm:space-y-6">
    {/* Our Story */}
    <div className="text-white space-y-3 sm:space-y-4 bg-black/40 p-4 sm:p-5 md:p-6 rounded-lg">
      <h1 className="text-2xl sm:text-3xl font-bold">Our Story</h1>
      <p className="text-sm sm:text-base leading-relaxed">
        Story paragraph baad m arrart kif ekteba m bhess hada rah yottallaa bhal page tbh. tell me iza mara2to aalaya
      </p>
    </div>

    {/* Our Values */}
    <div className="text-white p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-6 bg-black/40 rounded-lg">
      <h1 className="text-2xl sm:text-3xl font-bold">Our Values</h1>
      
      {/* Responsive grid for icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 text-white">
        {/* Health */}
        <div className="flex flex-col items-center justify-start space-y-2">
          <Heart 
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-red-400"
            data-aos="fade-right"
            data-aos-delay="0"
          />
          <p 
            className="text-sm sm:text-base font-medium text-center"
            data-aos="fade-right"
            data-aos-delay="200"
          >
            Health
          </p>
        </div>

        {/* Trust */}
        <div className="flex flex-col items-center justify-start space-y-2">
          <ShieldCheck 
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-green-400"
            data-aos="fade-right"
            data-aos-delay="100"
          />
          <p 
            className="text-sm sm:text-base font-medium text-center"
            data-aos="fade-right"
            data-aos-delay="300"
          >
            Trust
          </p>
        </div>

        {/* Transparency */}
        <div className="flex flex-col items-center justify-start space-y-2">
          <Eye 
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-blue-400"
            data-aos="fade-right"
            data-aos-delay="200"
          />
          <p 
            className="text-sm sm:text-base font-medium text-center"
            data-aos="fade-right"
            data-aos-delay="400"
          >
            Transparency
          </p>
        </div>

        {/* Innovation */}
        <div className="flex flex-col items-center justify-start space-y-2">
          <Lightbulb 
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-yellow-400"
            data-aos="fade-right"
            data-aos-delay="300"
          />
          <p 
            className="text-sm sm:text-base font-medium text-center"
            data-aos="fade-right"
            data-aos-delay="500"
          >
            Innovation
          </p>
        </div>

        {/* Community */}
        <div className="flex flex-col items-center justify-start space-y-2 col-span-2 sm:col-span-1">
          <Users 
            className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 text-purple-400"
            data-aos="fade-right"
            data-aos-delay="400"
          />
          <p 
            className="text-sm sm:text-base font-medium text-center"
            data-aos="fade-right"
            data-aos-delay="600"
          >
            Community
          </p>
        </div>
      </div>
    </div>

    {/* Founder Card - Responsive layout */}
    <div className="text-white p-4 sm:p-5 md:p-6 bg-black/40 rounded-lg">
      <div className="flex flex-col md:flex-row items-center md:items-start justify-start gap-4 sm:gap-6">
        {/* Founder Image - Centered on mobile, left on desktop */}
        <div 
          className="flex-shrink-0"
          data-aos="fade-right"
        >
          <img 
            src="#" 
            alt="Dani Al Hakim - Founder"
            className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 border-2 border-blue-400 rounded-full object-cover"
          />
        </div>

        {/* Founder Info - Centered on mobile, left-aligned on desktop */}
        <div 
          className="flex flex-col justify-center gap-3 sm:gap-4 md:gap-6 text-center md:text-left"
          data-aos="fade-left"
        >
          {/* Name and Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              <span className="text-blue-600">D</span>ani{' '}
              {' '}
              <span className="text-purple-600">H</span>akim
            </h1>
            <p className="text-lg sm:text-xl mt-1">Founder</p>
          </div>

          {/* Bio */}
          <p className="text-sm sm:text-base leading-relaxed">
            text placeholder: something about me{' '}
            <span className="text-blue-500">(🍩bheb l donuts)</span>
          </p>
        </div>
      </div>
    </div>

    {/* Why Choose Us */}
    <div className="text-white bg-black/40 rounded-lg flex flex-col gap-4 sm:gap-6 p-4 sm:p-5 md:p-6">
      <h1 className="text-2xl sm:text-3xl font-bold">Why Choose Us</h1>
      
      <div className="space-y-4 sm:space-y-6">
        {/* Secure Authentication */}
        <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <div className="flex-shrink-0">
            <ShieldCheck className="w-10 h-10 sm:w-12 sm:h-12 text-green-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2">Secure Authentication</h2>
            <p className="text-sm sm:text-base text-gray-200">
              Your data is protected with industry-standard encryption and secure authentication methods.
            </p>
          </div>
        </div>

        {/* Personalization */}
        <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <div className="flex-shrink-0">
            <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2">Personalization</h2>
            <p className="text-sm sm:text-base text-gray-200">
              Customize your fitness journey with personalized workout plans and tracking that adapts to your goals.
            </p>
          </div>
        </div>

        {/* Companion */}
        <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
          <div className="flex-shrink-0">
            <Heart className="w-10 h-10 sm:w-12 sm:h-12 text-red-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-semibold mb-2">Your Fitness Companion</h2>
            <p className="text-sm sm:text-base text-gray-200">
              We're with you every step of the way, providing support, motivation, and insights to help you succeed.
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>

  <Footer />
</>
    );
}
export default AboutUsPage;