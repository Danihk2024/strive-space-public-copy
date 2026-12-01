import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
//import AppNavbar from "../components/layout/AppNavbar";
import Footer from "../components/layout/Footer";
import Button from "../components/ui/Button";
import { useState, useEffect } from "react";
import { getUserTemplates, getWorkoutHistory } from "../lib/workoutHelpers";
import { 
  getWorkoutsThisWeek, 
  getVolumeThisMonth, 
  getPersonalRecordsCount, 
  getCurrentStreak 
} from "../lib/analytics/statsHelpers";
import type { TemplateData, WorkoutHistoryItem } from "../lib/workoutHelpers";
import { Calendar, Timer, Dumbbell, TrendingUp, Award, Flame, Activity, StickyNote } from "lucide-react";
import { Cardio } from "ldrs/react";
import { Helmet } from "react-helmet-async";
function WorkoutPage() {
  const [templates, setTemplates] = useState<TemplateData[]>([]);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutHistoryItem[]>([]);
  const [weeklyWorkouts, setWeeklyWorkouts] = useState<number>(0);
  const [monthlyVolume, setMonthlyVolume] = useState<number>(0);
  const [prCount, setPrCount] = useState<number>(0);
  const [currentStreak, setCurrentStreak] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate('/login');
        return;
      }

      // Fetch stats in parallel
      const [weeklyRes, volumeRes, prRes, streakRes] = await Promise.all([
        getWorkoutsThisWeek(user.id),
        getVolumeThisMonth(user.id),
        getPersonalRecordsCount(user.id),
        getCurrentStreak(user.id),
      ]);

      setWeeklyWorkouts(weeklyRes.data);
      setMonthlyVolume(volumeRes.data);
      setPrCount(prRes.data);
      setCurrentStreak(streakRes.data);
      setStatsLoading(false);

      // Fetch user's templates
      const { data: templatesData } = await getUserTemplates(user.id);
      setTemplates(templatesData || []);

      // Fetch workout history
      const { data: historyData } = await getWorkoutHistory(user.id, 10);
      setWorkoutHistory(historyData || []);

      setLoading(false);
    };

    fetchUserData();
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
      <main className="flex-1 w-full max-w-[95%] sm:max-w-[90%] md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8    ">
        {/* Page Header */}
        <div className="mb-6 sm:mb-8  pt-[30px] md:pt-[35px]">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white drop-shadow-lg">Workouts</h1>
          <p className="text-white/90 mt-1 text-sm sm:text-base drop-shadow">Track your fitness journey</p>
        </div>

        {/* Quick Stats - NOW AT TOP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {/* Workouts This Week */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-4 sm:p-5 text-white hover:shadow-xl transition-all hover:scale-[1.02]">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
              {statsLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
            </div>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              {statsLoading ? '--' : weeklyWorkouts}
            </div>
            <div className="text-xs sm:text-sm opacity-90 mt-1">Workouts This Week</div>
          </div>

          {/* Monthly Volume */}
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-4 sm:p-5 text-white hover:shadow-xl transition-all hover:scale-[1.02]">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
              {statsLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
            </div>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              {statsLoading ? '--' : monthlyVolume.toLocaleString()}
            </div>
            <div className="text-xs sm:text-sm opacity-90 mt-1">Volume This Month (kg)</div>
          </div>

          {/* Personal Records */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-4 sm:p-5 text-white hover:shadow-xl transition-all hover:scale-[1.02]">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
              {statsLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
            </div>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              {statsLoading ? '--' : prCount}
            </div>
            <div className="text-xs sm:text-sm opacity-90 mt-1">Personal Records</div>
          </div>

          {/* Current Streak */}
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-4 sm:p-5 text-white hover:shadow-xl transition-all hover:scale-[1.02]">
            <div className="flex items-center justify-between mb-2">
              <Flame className="w-6 h-6 sm:w-8 sm:h-8 opacity-80" />
              {statsLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
            </div>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">
              {statsLoading ? '--' : currentStreak}
            </div>
            <div className="text-xs sm:text-sm opacity-90 mt-1">Day Streak </div>
          </div>
        </div>

        {/* Quick Actions Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Create New Workout */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-5 sm:p-6 lg:p-8 text-white hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer"
               onClick={() => navigate('/start-workout')}>
            <div className="flex items-start justify-between">
              <div className="w-full">
                <div className="text-3xl sm:text-4xl lg:text-5xl mb-3"><Dumbbell size={32} color="white"/></div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">Start New Workout</h2>
                <p className="text-blue-100 mb-4 text-sm sm:text-base">
                  Create a custom workout from scratch
                </p>
                <Button 
                  variant="primary" 
                  className="bg-white text-blue-600 hover:bg-blue-50 text-sm sm:text-base w-full sm:w-auto"
                >
                  Get Started →
                </Button>
              </div>
            </div>
          </div>

          {/* Use Template */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-5 sm:p-6 lg:p-8 text-white hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer"
               onClick={() => navigate('/mock')}>{/* TODO: Open template selector modal */}
            <div className="flex items-start justify-between">
              <div className="w-full">
                <div className="text-3xl sm:text-4xl lg:text-5xl mb-3"><StickyNote  size={32} color="white"/></div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-2">Use Template</h2>
                <p className="text-purple-100 mb-4 text-sm sm:text-base">
                  Start from a saved workout template
                </p>
                <Button 
                  variant="primary" 
                  className="bg-white text-purple-600 hover:bg-purple-50 text-sm sm:text-base w-full sm:w-auto"
                >
                  Browse Templates →
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* My Templates Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">My Templates</h2>
            <button 
              className="text-blue-600 hover:text-blue-700 text-sm sm:text-base font-medium hover:underline"
              onClick={() => navigate('/templates')}
            >
              View All →
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8 sm:py-12">
              <div className="h-8 w-8 sm:h-10 sm:w-10">
                <Cardio color="blue" />
              </div>
            </div>
          ) : templates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {templates.slice(0, 3).map((template) => (
                <div 
                  key={template.id}
                  className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer bg-white"
                  onClick={() => {navigate(`/workout-template/${template.id}`)}}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{template.name}</h3>
                    {template.is_favorite && <span className="text-lg sm:text-xl">⭐</span>}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 mb-3 line-clamp-2">
                    {template.description || 'No description'}
                  </p>
                  <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
                    <span>{template.workout_template_exercises.length} exercises</span>
                    <Button 
                      variant="primary" 
                      className="text-xs px-3 py-1.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        // TODO: Start workout from this template
                      }}
                    >
                      Use
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12 text-gray-500">
              <div className="text-4xl sm:text-5xl mb-3">📝</div>
              <p className="mb-2 text-sm sm:text-base font-medium">No templates yet</p>
              <p className="text-xs sm:text-sm">Create your first template from a workout</p>
            </div>
          )}
        </div>

        {/* Workout History Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 md:p-6 lg:p-8 mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
            <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Recent Workouts</h2>
            <button 
              className="text-blue-600 hover:text-blue-700 text-sm sm:text-base font-medium hover:underline"
              onClick={() => navigate('/workout-history')}
            >
              View All →
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8 sm:py-12">
              <div className=" h-8 w-8 sm:h-10 sm:w-10 ">
                <Cardio color="blue" />
              </div>
            </div>
          ) : workoutHistory.length > 0 ? (
            <div className="space-y-2 sm:space-y-3">
              {workoutHistory.slice(0, 5).map((workout) => (
                <div 
                  key={workout.id}
                  className="border-2 border-gray-200 rounded-lg p-3 sm:p-4 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer bg-white"
                  onClick={() => navigate(`/workout/${workout.id}`)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base truncate">{workout.name}</h3>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 items-center text-xs sm:text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Calendar size={14} className="sm:w-4 sm:h-4 flex-shrink-0" color="blue"/>
                          <span className="truncate">{formatDate(workout.workout_date)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Timer size={14} className="sm:w-4 sm:h-4 flex-shrink-0" color="blue"/>
                          <span>{calculateDuration(workout.start_time, workout.end_time)}</span>
                        </span>
                        {workout.muscle_groups && workout.muscle_groups.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Dumbbell size={14} className="sm:w-4 sm:h-4 flex-shrink-0" color="blue" />
                            <span className="truncate">{workout.muscle_groups.join(', ')}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-2 flex-shrink-0">
                      <span className="text-gray-400 text-lg">→</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12 text-gray-500">
              <div className="text-5xl sm:text-6xl mb-4">🏃‍♂️</div>
              <p className="text-base sm:text-lg font-medium mb-2">No workouts yet</p>
              <p className="text-xs sm:text-sm mb-4">Start your first workout to see your history here</p>
              <Button 
                variant="primary"
                className="px-4 py-2 text-sm sm:text-base"
                onClick={() => navigate('/start-workout')}
              >
                Start First Workout
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default WorkoutPage;