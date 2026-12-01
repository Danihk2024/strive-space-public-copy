// src/components/features/workout/TemplateDetails.tsx - UPDATED
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { getUserTemplates, type TemplateData } from '../../../lib/workoutHelpers';
import { Dumbbell, Edit, Star, Calendar, ListChecks, Lightbulb } from 'lucide-react';
import { Cardio } from 'ldrs/react';

interface TemplateDetailsProps {
  id: string;
}

export default function TemplateDetails({ id }: TemplateDetailsProps) {
  const navigate = useNavigate();
  const [template, setTemplate] = useState<TemplateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTemplateDetails();
  }, [id]);

  const loadTemplateDetails = async () => {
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
    } catch (err) {
      console.error('Error loading template:', err);
      setError('Failed to load template details');
    } finally {
      setLoading(false);
    }
  };

  // Navigate to customization page instead of creating workout directly
  const handleStartWorkout = () => {
    navigate(`/template/start/${id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="h-12 w-12 "><Cardio /></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <p className="font-medium">Error</p>
          <p className="text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-gray-500">Template not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 pt-0">
      {/* Header Card */}
        <h1 className='text-white text-2xl font-bold p-6 pt-0'>Template Details</h1>
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{template.name}</h1>
              {template.is_favorite && (
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
              )}
            </div>
            {template.description && (
              <p className="text-gray-600 mt-2">{template.description}</p>
            )}
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
          <div className="flex items-center gap-2">
            <ListChecks className="w-4 h-4" />
            <span>{template.workout_template_exercises.length} exercises</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Created {new Date(template.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Start Workout Button - Now navigates to customization */}
        <button
          onClick={handleStartWorkout}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 font-semibold text-lg transition-all shadow-lg hover:shadow-xl"
        >
          <Edit className="w-6 h-6" />
          <span>Customize & Start Workout</span>
        </button>

        <p className="text-xs text-gray-500 text-center mt-3">
          <Lightbulb className='inline-block mb-1' size={15}/> You'll be able to edit workout details before starting
        </p>
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-white">
          <Dumbbell className="w-5 h-5" />
          Exercises in This Template
        </h2>

        {template.workout_template_exercises
          .sort((a, b) => a.exercise_order - b.exercise_order)
          .map((exercise, index) => (
            <div
              key={exercise.id}
              className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow"
            >
              {/* Exercise Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">
                      {exercise.exercises.name}
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
                      <span className="bg-gray-100 px-2 py-1 rounded-full">
                        {exercise.exercises.category}
                      </span>
                      <span className="bg-gray-100 px-2 py-1 rounded-full">
                        {exercise.exercises.equipment}
                      </span>
                      <span className="bg-gray-100 px-2 py-1 rounded-full">
                        {exercise.exercises.tracking_type.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Target Sets & Reps */}
              <div className="grid grid-cols-2 gap-4 mt-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500 font-medium">Target Sets</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {exercise.target_sets}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Target Reps</p>
                  <p className="text-2xl font-bold text-green-600">
                    {exercise.target_reps_min}
                    {exercise.target_reps_max && exercise.target_reps_max !== exercise.target_reps_min
                      ? ` - ${exercise.target_reps_max}`
                      : ''}
                  </p>
                </div>
              </div>

              {/* Exercise Notes */}
              {exercise.notes && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-gray-500 font-medium mb-1">Notes:</p>
                  <p className="text-sm text-gray-700">{exercise.notes}</p>
                </div>
              )}

              {/* Exercise Description */}
              {exercise.exercises.description && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 font-medium mb-1">How to perform:</p>
                  <p className="text-sm text-gray-600">{exercise.exercises.description}</p>
                </div>
              )}
            </div>
          ))}
      </div>

      {/* Bottom Action Button */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <button
          onClick={handleStartWorkout}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-lg transition-all"
        >
          <Edit className="w-6 h-6" />
          <span>Ready? Customize & Start!</span>
        </button>
      </div>
    </div>
  );
}