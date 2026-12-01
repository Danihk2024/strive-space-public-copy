// src/pages/StartFromTemplatePage.tsx
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { getUserTemplates, type TemplateData } from '../lib/workoutHelpers';
import { Play, Edit2, Dumbbell, Lightbulb } from 'lucide-react';
import Footer from '../components/layout/Footer';
import { Cardio } from 'ldrs/react';
import { Helmet } from 'react-helmet-async';
const MUSCLE_GROUPS = [
  'chest', 'back', 'legs', 'shoulders', 
  'biceps', 'triceps', 'forearms', 'core', 'cardio'
];

export default function StartFromTemplatePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<TemplateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  // Editable workout data
  const [workoutName, setWorkoutName] = useState('');
  const [muscleGroups, setMuscleGroups] = useState<string[]>([]);
  const [workoutType, setWorkoutType] = useState('');
  const [notes, setNotes] = useState('');

  

  const loadTemplate = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in');
        return;
      }

      const { data: templates, error: fetchError } = await getUserTemplates(user.id);

      if (fetchError) {
        setError(fetchError);
        return;
      }

      const foundTemplate = templates.find(t => t.id === parseInt(id));
      
      if (!foundTemplate) {
        setError('Template not found');
        return;
      }

      setTemplate(foundTemplate);
      
      // Pre-fill with template data
      setWorkoutName(foundTemplate.name);
      setNotes(foundTemplate.description || '');
      
      // Infer muscle groups from exercises
      const inferredMuscleGroups = new Set<string>();
      foundTemplate.workout_template_exercises.forEach(ex => {
        const category = ex.exercises.category.toLowerCase();
        if (MUSCLE_GROUPS.includes(category)) {
          inferredMuscleGroups.add(category);
        }
      });
      setMuscleGroups(Array.from(inferredMuscleGroups));

    } catch (err) {
      console.error('Error loading template:', err);
      setError('Failed to load template');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadTemplate();
    }
  }, [id, loadTemplate]);
/*
  const loadTemplate = async () => {
    if (!id) return;

    setLoading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError('You must be logged in');
        return;
      }

      const { data: templates, error: fetchError } = await getUserTemplates(user.id);

      if (fetchError) {
        setError(fetchError);
        return;
      }

      const foundTemplate = templates.find(t => t.id === parseInt(id));
      
      if (!foundTemplate) {
        setError('Template not found');
        return;
      }

      setTemplate(foundTemplate);
      
      // Pre-fill with template data
      setWorkoutName(foundTemplate.name);
      setNotes(foundTemplate.description || '');
      
      // Infer muscle groups from exercises
      const inferredMuscleGroups = new Set<string>();
      foundTemplate.workout_template_exercises.forEach(ex => {
        const category = ex.exercises.category.toLowerCase();
        if (MUSCLE_GROUPS.includes(category)) {
          inferredMuscleGroups.add(category);
        }
      });
      setMuscleGroups(Array.from(inferredMuscleGroups));

    } catch (err) {
      console.error('Error loading template:', err);
      setError('Failed to load template');
    } finally {
      setLoading(false);
    }
  };
*/
  const toggleMuscleGroup = (group: string) => {
    setMuscleGroups(prev =>
      prev.includes(group)
        ? prev.filter(g => g !== group)
        : [...prev, group]
    );
  };

  const handleStartWorkout = async () => {
    if (!template) return;

    // Validation
    if (!workoutName.trim()) {
      alert('Please enter a workout name');
      return;
    }

    setStarting(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('You must be logged in');
        return;
      }

      // Step 1: Create workout with all metadata
      const { data: newWorkout, error: workoutError } = await supabase
        .from('workouts')
        .insert({
          user_id: user.id,
          template_id: template.id,
          name: workoutName,
          workout_date: new Date().toISOString().split('T')[0],
          start_time: new Date().toISOString(),
          muscle_groups: muscleGroups,
          workout_type: workoutType || null,
          notes: notes || null,
          is_template: false, // This is an active workout, NOT a template
        })
        .select('id')
        .single();

      if (workoutError) throw workoutError;
      if (!newWorkout) throw new Error('Failed to create workout');

      // Step 2: Copy exercises from template
      const exercisesToInsert = template.workout_template_exercises.map((ex) => ({
        workout_id: newWorkout.id,
        exercise_id: ex.exercise_id,
        exercise_order: ex.exercise_order,
        superset_group: ex.superset_group,
        notes: ex.notes,
      }));

      const { error: exercisesError } = await supabase
        .from('workout_exercises')
        .insert(exercisesToInsert);

      if (exercisesError) throw exercisesError;

      // Step 3: Optionally create starter sets based on template targets
      // (You can uncomment this if you want pre-filled sets)
      /*
      for (const ex of template.workout_template_exercises) {
        const { data: workoutExercise } = await supabase
          .from('workout_exercises')
          .select('id')
          .eq('workout_id', newWorkout.id)
          .eq('exercise_id', ex.exercise_id)
          .single();

        if (workoutExercise) {
          const starterSets = Array.from({ length: ex.target_sets }, (_, i) => ({
            workout_exercise_id: workoutExercise.id,
            set_number: i + 1,
            set_type: 'normal',
            reps: null, // User will fill during workout
            weight: null,
            is_completed: false,
          }));

          await supabase.from('sets').insert(starterSets);
        }
      }
      */

      alert('✅ Workout started! Start tracking your sets.');
      navigate(`/workout/active/${newWorkout.id}`);

    } catch (err) {
      console.error('Error starting workout:', err);
      setError(err instanceof Error ? err.message : 'Failed to start workout');
      alert('Failed to start workout. Please try again.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-fixed bg-cover bg-center flex items-center justify-center" >
        <div className=" h-12 w-12"><Cardio color='blue'/></div>
      </div>
    );
  }

  if (error || !template) {
    return (
    <div className="flex flex-col min-h-screen"  >
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 font-medium">{error || 'Template not found'}</p>
            <button
              onClick={() => navigate('/workout')}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Workouts
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
     {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-1 pt-20 pb-8">
        <div className="max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center gap-3 mb-4">
              <Edit2 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold">Customize Your Workout</h1>
                <p className="text-gray-600">Based on template: {template.name}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              Edit the details below before starting your workout session.
            </p>
          </div>

          {/* Editable Form */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Workout Details</h2>

            {/* Workout Name */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Workout Name *
              </label>
              <input
                type="text"
                value={workoutName}
                onChange={(e) => setWorkoutName(e.target.value)}
                placeholder="e.g., Push Day, Leg Day"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Muscle Groups */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Muscle Groups (auto-detected, click to edit)
              </label>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_GROUPS.map(group => (
                  <button
                    key={group}
                    onClick={() => toggleMuscleGroup(group)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      muscleGroups.includes(group)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            {/* Workout Type */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Workout Type (optional)
              </label>
              <select
                value={workoutType}
                onChange={(e) => setWorkoutType(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">Select type...</option>
                <option value="strength">Strength</option>
                <option value="hypertrophy">Hypertrophy</option>
                <option value="endurance">Endurance</option>
                <option value="power">Power</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>

            {/* Notes */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special notes for today's workout?"
                rows={3}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Exercises Preview */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Dumbbell className="w-5 h-5" />
              Exercises ({template.workout_template_exercises.length})
            </h2>

            <div className="space-y-3">
              {template.workout_template_exercises
                .sort((a, b) => a.exercise_order - b.exercise_order)
                .map((exercise, idx) => (
                  <div
                    key={exercise.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{exercise.exercises.name}</p>
                      <p className="text-xs text-gray-500">
                        Target: {exercise.target_sets} sets × {exercise.target_reps_min}
                        {exercise.target_reps_max && exercise.target_reps_max !== exercise.target_reps_min
                          ? `-${exercise.target_reps_max}`
                          : ''} reps
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            <p className="text-xs text-gray-500 mt-4">
              <Lightbulb className='inline-block mb-1' size={15}/> You can add more sets during the workout as needed!
            </p>
          </div>

          {/* Start Button */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <button
              onClick={handleStartWorkout}
              disabled={starting || !workoutName.trim()}
              className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 font-semibold text-lg transition-all shadow-lg ${
                starting || !workoutName.trim() ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {starting ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  <span>Starting Workout...</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6" />
                  <span>Start Workout Now!</span>
                </>
              )}
            </button>

            <div className="flex gap-2 mt-3">
              <button
                onClick={() => navigate(`/template/${id}`)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
    </>
  );
}