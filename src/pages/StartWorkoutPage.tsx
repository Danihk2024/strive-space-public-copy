// src/pages/StartWorkoutPage.tsx
import WorkoutForm from '../components/features/workout/workoutForm';
import Footer from '../components/layout/Footer';
import { Helmet } from 'react-helmet-async';
function StartWorkoutPage() {
    
  return (
    < >
     {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
      <div className='flex flex-col min-h-screen'>

      <div className=" flex-1 pt-12 pb-12">
        <WorkoutForm />
      </div>
      <Footer />
      </div>
    </>
  );
}

export default StartWorkoutPage;