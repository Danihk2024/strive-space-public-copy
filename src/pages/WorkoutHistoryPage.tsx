import Footer from "../components/layout/Footer";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { getWorkoutHistory } from "../lib/workoutHelpers";
import type { WorkoutHistoryItem } from "../lib/workoutHelpers";
import { useNavigate } from "react-router-dom";
import { Calendar, Timer, Dumbbell } from "lucide-react";
import { Cardio } from "ldrs/react";
import { Helmet } from "react-helmet-async";
function WorkoutHistoryPage() {
    const navigate = useNavigate();
    const [workoutHistory, setWorkoutHistory] = useState<WorkoutHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    useEffect(() => {
        const fetchWorkoutHistory = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return;
      }
                // Fetch workout history
                const { data: historyData } = await getWorkoutHistory(user.id, 20);
                setWorkoutHistory(historyData || []);

      setLoading(false);
    
            } catch (err) {
                setError('Failed to load workout history.');
                console.error(err);
            } finally {
                setLoading(false);
            }
    }
    fetchWorkoutHistory();
}, [navigate]);
const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const calculateDuration = (start: string | null, end: string | null) => {
    if (!start || !end) return 'N/A';
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime();
    const minutes = Math.round((endTime - startTime) / 60000);
    return `${minutes} min`;
  };

  return (
    <>
     {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
    <div className="flex flex-col min-h-screen">

<main className="flex-1 max-w-4xl w-full mx-auto sm:px-6 lg:px-8 py-8 md:py-12">

        <div>
            <div className="pb-6">
                <p className="text-3xl font-bold text-white">

            Workout History 
                </p>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                {loading ? (
<div className="flex justify-center py-8">
              <div className="h-8 w-8 sm:h-10 sm:w-10">
                <Cardio color="blue"  />
              </div>
            </div>                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : workoutHistory.length === 0 ? (
                    <p>No workout history found.</p>
                ) : (
                    <div className="space-y-3">
                        <h2 className="text-xl font-bold text-gray-900">Recent Workouts</h2>
                        {workoutHistory.map((item) => (
                            <div 
                            className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer"
                            onClick={() => navigate(`/workout/${item.id}`)}
                            key={item.id}>
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                <p className="font-semibold text-gray-900 mb-1">{item.name}</p>
                                <div className="flex flex-wrap text-xs text-gray-600 gap-2">
                                 <span><Calendar size={18}color="blue"/></span><span>  {formatDate(item.workout_date)}</span>
                        <span><Timer size={18}color="blue"/></span><span>  {calculateDuration(item.start_time, item.end_time)}</span>
                        {item.muscle_groups && item.muscle_groups.length > 0 && (
                            <>
                          <span><Dumbbell size={18}color="blue"/></span><span>  {item.muscle_groups.join(', ')}</span>
                        </>)}
                        </div>
                        </div>
                        <div className="ml-4">
                     <span className="text-gray-400">→</span>
                        </div>
                        </div>
                                </div>
                        ))
                        }
                    </div>
                )
                        }
                            
            </div>
            </div>
</main>
<Footer />
    </div>
    </>
);
}
export default WorkoutHistoryPage;