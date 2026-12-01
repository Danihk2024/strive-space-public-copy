// src/components/features/workout/WorkoutForm.tsx - WITH VALIDATION
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabaseClient';
import { searchExercises, createWorkout } from '../../../lib/workoutHelpers';
import { checkSetLimit, checkWorkoutLimit } from '../../../lib/featureAccessHelpers';
import type { SetLimitCheck, WorkoutLimitCheck } from '../../../lib/featureAccessHelpers';
import Button from '../../ui/Button';
import { AlertCircle, ArchiveRestore, Save, Slash, Trash } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { Cardio } from 'ldrs/react';

// ✅ VALIDATION LIMITS
const VALIDATION_LIMITS = {
  reps: { min: 0, max: 100 },
  weight: { min: 0, max: 500 },
  duration_seconds: { min: 0, max: 7200 }, // 2 hours max
  distance: { min: 0, max: 100 }, // 100km max
  rpe: { min: 1, max: 10 },
};

// ✅ VALIDATION FUNCTION
const validateNumberInput = (
  value: string | number | undefined,
  field: keyof typeof VALIDATION_LIMITS
): number | undefined => {
  if (value === undefined || value === '') return undefined;
  
  const num = typeof value === 'string' ? parseFloat(value) : value;
  
  if (isNaN(num)) return undefined;
  
  const limits = VALIDATION_LIMITS[field];
  
  // Clamp to valid range
  const clamped = Math.max(limits.min, Math.min(limits.max, num));
  
  return clamped;
};

// Types
interface Exercise {
  id: number;
  name: string;
  category: string;
  equipment: string;
  tracking_type: string;
  execution_mode: string;
}

interface WorkoutSet {
  set_number: number;
  set_type?: 'normal' | 'warmup' | 'dropset' | 'failure';
  weight?: number;
  reps?: number;
  duration_seconds?: number;
  distance?: number;
  rpe?: number;
  notes?: string;
  is_completed: boolean;
}

interface WorkoutExercise {
  id: string;
  exercise: Exercise;
  sets: WorkoutSet[];
  notes?: string;
  isExpanded: boolean;
}

interface WorkoutData {
  name: string;
  muscle_groups: string[];
  exercises: WorkoutExercise[];
  notes?: string;
}

const MUSCLE_GROUPS = [
  'chest', 'back', 'legs', 'shoulders', 
  'biceps', 'triceps', 'forearms', 'core', 'cardio'
];

const CABLE_PLATE_TO_KG: { [key: number]: number } = {
  1: 4.5, 2: 9, 3: 13.5, 4: 18, 5: 22.5,
  6: 27, 7: 31.5, 8: 36, 9: 40.5, 10: 45,
  11: 49.5, 12: 54, 13: 58.5, 14: 63, 15: 67.5,
  16: 72, 17: 76.5, 18: 81, 19: 85.5, 20: 90
};

export default function WorkoutForm() {
  const navigate = useNavigate();
  
  // Workout state
  const [workout, setWorkout] = useState<WorkoutData>({
    name: '',
    muscle_groups: [],
    exercises: [],
    notes: ''
  });

  // Exercise search state
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<Exercise[]>([]);
  const [showExerciseList, setShowExerciseList] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  // Limit state
  const [workoutLimitInfo, setWorkoutLimitInfo] = useState<WorkoutLimitCheck | null>(null);
  const [setLimitInfo, setSetLimitInfo] = useState<SetLimitCheck | null>(null);
  const [loadingLimits, setLoadingLimits] = useState(true);
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load exercises on mount
  useEffect(() => {
    const loadExercises = async () => {
      setLoading(true);
      try {
        const exercises = await searchExercises();
        setAllExercises(exercises);
        setFilteredExercises(exercises);
      } catch (err) {
        console.error('Error loading exercises:', err);
        setError('Failed to load exercises');
      } finally {
        setLoading(false);
      }
    };

    loadExercises();
  }, []);

  // Load limits on mount and when exercises change
  useEffect(() => {
    const loadLimits = async () => {
      setLoadingLimits(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const [workoutCheck, setCheck] = await Promise.all([
          checkWorkoutLimit(user.id),
          checkSetLimit(user.id)
        ]);

        setWorkoutLimitInfo(workoutCheck);
        setSetLimitInfo(setCheck);
      } catch (err) {
        console.error('Error loading limits:', err);
      } finally {
        setLoadingLimits(false);
      }
    };

    loadLimits();
  }, [workout.exercises]);

  // Filter exercises
  useEffect(() => {
    let filtered = allExercises;

    if (exerciseSearch) {
      filtered = filtered.filter(ex => 
        ex.name.toLowerCase().includes(exerciseSearch.toLowerCase())
      );
    }

    if (selectedCategories.length > 0) {
      filtered = filtered.filter(ex => 
        selectedCategories.includes(ex.category)
      );
    }

    setFilteredExercises(filtered);
  }, [exerciseSearch, selectedCategories, allExercises]);

  const toggleMuscleGroup = (group: string) => {
    setWorkout(prev => ({
      ...prev,
      muscle_groups: prev.muscle_groups.includes(group)
        ? prev.muscle_groups.filter(g => g !== group)
        : [...prev.muscle_groups, group]
    }));
  };

  const toggleCategoryFilter = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const addExercise = (exercise: Exercise) => {
    const newExercise: WorkoutExercise = {
      id: `temp-${Date.now()}-${Math.random()}`,
      exercise,
      sets: [createEmptySet(1, exercise.tracking_type)],
      isExpanded: true
    };

    setWorkout(prev => ({
      ...prev,
      exercises: [...prev.exercises, newExercise]
    }));

    setExerciseSearch('');
    setShowExerciseList(false);
  };

  const createEmptySet = (setNumber: number, trackingType: string): WorkoutSet => {
    const baseSet: WorkoutSet = {
      set_number: setNumber,
      set_type: 'normal',
      is_completed: false
    };

    if (trackingType === 'weight_reps') {
      return { ...baseSet, weight: undefined, reps: undefined };
    } else if (trackingType === 'bodyweight_reps') {
      return { ...baseSet, reps: undefined };
    } else if (trackingType === 'duration') {
      return { ...baseSet, duration_seconds: undefined };
    } else if (trackingType === 'distance') {
      return { ...baseSet, distance: undefined, duration_seconds: undefined };
    } else if (trackingType === 'reps_and_time') {
      return { ...baseSet, reps: undefined, duration_seconds: undefined };
    }

    return baseSet;
  };

  const addSet = (exerciseId: string) => {
    if (setLimitInfo && !setLimitInfo.canAddSets) {
      alert(setLimitInfo.message || 'Set limit reached');
      return;
    }

    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.id === exerciseId) {
          const newSetNumber = ex.sets.length + 1;
          return {
            ...ex,
            sets: [...ex.sets, createEmptySet(newSetNumber, ex.exercise.tracking_type)]
          };
        }
        return ex;
      })
    }));
  };

  const removeSet = (exerciseId: string, setIndex: number) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.id === exerciseId) {
          const newSets = ex.sets.filter((_, idx) => idx !== setIndex);
          return {
            ...ex,
            sets: newSets.map((set, idx) => ({ ...set, set_number: idx + 1 }))
          };
        }
        return ex;
      })
    }));
  };

  // ✅ UPDATED WITH VALIDATION
  const updateSet = (
    exerciseId: string, 
    setIndex: number, 
    field: keyof WorkoutSet, 
    value: number | string | boolean | undefined
  ) => {
    // ✅ Validate numeric fields
    let validatedValue = value;
    
    if (typeof value === 'number' || typeof value === 'string') {
      if (field === 'reps' || field === 'weight' || field === 'duration_seconds' || 
          field === 'distance' || field === 'rpe') {
        validatedValue = validateNumberInput(value, field as keyof typeof VALIDATION_LIMITS);
      }
    }

    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            sets: ex.sets.map((set, idx) =>
              idx === setIndex ? { ...set, [field]: validatedValue } : set
            )
          };
        }
        return ex;
      })
    }));
  };

  const removeExercise = (exerciseId: string) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.filter(ex => ex.id !== exerciseId)
    }));
  };

  const toggleExerciseExpanded = (exerciseId: string) => {
    setWorkout(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex =>
        ex.id === exerciseId ? { ...ex, isExpanded: !ex.isExpanded } : ex
      )
    }));
  };

  const handleSaveWorkout = async (saveAsTemplate: boolean = false) => {
    if (workoutLimitInfo && !workoutLimitInfo.canCreateWorkout && !saveAsTemplate) {
      alert(workoutLimitInfo.message || 'Workout limit reached');
      navigate('/subscription-plans');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('You must be logged in to save a workout');
        return;
      }

      if (!workout.name.trim()) {
        alert('Please enter a workout name');
        return;
      }

      if (workout.exercises.length === 0) {
        alert('Please add at least one exercise');
        return;
      }

      if (saveAsTemplate) {
        console.log("Template feature stopped for now: " + saveAsTemplate);
      } else {
        const workoutInput = {
          name: workout.name,
          muscle_groups: workout.muscle_groups,
          notes: workout.notes,
          exercises: workout.exercises.map((ex, index) => ({
            exercise_id: ex.exercise.id,
            exercise_order: index + 1,
            sets: ex.sets,
            notes: ex.notes
          }))
        };

        const { error: saveError } = await createWorkout(user.id, workoutInput);
        
        if (saveError) {
          setError(saveError);
          alert('Error: ' + saveError);
          return;
        }

        alert('✅ Workout saved successfully!');
        navigate('/workout');
      }
    } catch (err) {
      console.error('Error saving workout:', err);
      setError(err instanceof Error ? err.message : 'Failed to save workout');
      alert('Failed to save workout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isCableEquipment = (equipment: string): boolean => {
    const eq = equipment.toLowerCase().trim();
    return eq === 'cable' || eq.includes('cable') || eq === 'machine';
  };

  // ✅ Helper to check if value exceeds limit
  const isOverLimit = (value: number | undefined, field: keyof typeof VALIDATION_LIMITS) => {
    if (!value) return false;
    const limit = VALIDATION_LIMITS[field];
    return value > limit.max || value < limit.min;
  };

  const renderSetInputs = (exercise: WorkoutExercise, setData: WorkoutSet, setIndex: number) => {
    const { tracking_type, equipment } = exercise.exercise;

    return (
      <div key={setIndex} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg flex-wrap">
        <span className="font-medium text-gray-700 w-12">#{setData.set_number}</span>

        <select
          value={setData.set_type || 'normal'}
          onChange={(e) => updateSet(exercise.id, setIndex, 'set_type', e.target.value as WorkoutSet['set_type'])}
          className="px-2 py-1 border rounded text-xs bg-white"
          title="Set Type"
        >
          <option value="normal">Normal</option>
          <option value="warmup">Warm-up</option>
          <option value="dropset">Drop Set</option>
          <option value="failure">Failure</option>
        </select>

        {tracking_type === 'weight_reps' && (
          <>
            {isCableEquipment(equipment) ? (
              <select
                value={setData.weight ? Object.keys(CABLE_PLATE_TO_KG).find(
                  plate => CABLE_PLATE_TO_KG[Number(plate)] === setData.weight
                ) || '' : ''}
                onChange={(e) => {
                  const plateNum = parseInt(e.target.value);
                  const kg = CABLE_PLATE_TO_KG[plateNum];
                  updateSet(exercise.id, setIndex, 'weight', kg);
                }}
                className="px-3 py-2 border rounded-md bg-white min-w-[120px]"
              >
                <option value="">Select Plate</option>
                {Object.keys(CABLE_PLATE_TO_KG).map(plate => (
                  <option key={plate} value={plate}>
                    Plate #{plate} ({CABLE_PLATE_TO_KG[Number(plate)]}kg)
                  </option>
                ))}
              </select>
            ) : (
              <>
                <div className="relative">
                  <input
                    type="number"
                    placeholder="Weight"
                    value={setData.weight || ''}
                    onChange={(e) => updateSet(exercise.id, setIndex, 'weight', e.target.value)}
                    onBlur={(e) => {
                      const validated = validateNumberInput(e.target.value, 'weight');
                      if (validated !== undefined && validated !== setData.weight) {
                        updateSet(exercise.id, setIndex, 'weight', validated);
                      }
                    }}
                    className={`w-20 px-3 py-2 border rounded-md ${
                      isOverLimit(setData.weight, 'weight') ? 'border-red-500 bg-red-50' : ''
                    }`}
                    step="0.5"
                  />
                  {isOverLimit(setData.weight, 'weight') && (
                    <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                      Max {VALIDATION_LIMITS.weight.max}kg
                    </span>
                  )}
                </div>
                <span className="text-gray-500">kg</span>
              </>
            )}
            <span className="text-gray-500">×</span>
            <div className="relative">
              <input
                type="number"
                placeholder="Reps"
                value={setData.reps || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'reps', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'reps');
                  if (validated !== undefined && validated !== setData.reps) {
                    updateSet(exercise.id, setIndex, 'reps', validated);
                  }
                }}
                className={`w-20 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.reps, 'reps') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
              {isOverLimit(setData.reps, 'reps') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.reps.max}
                </span>
              )}
            </div>
            <span className="text-gray-500">reps</span>
          </>
        )}

        {tracking_type === 'bodyweight_reps' && (
          <>
            <div className="relative">
              <input
                type="number"
                placeholder="Reps"
                value={setData.reps || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'reps', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'reps');
                  if (validated !== undefined && validated !== setData.reps) {
                    updateSet(exercise.id, setIndex, 'reps', validated);
                  }
                }}
                className={`w-24 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.reps, 'reps') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
              {isOverLimit(setData.reps, 'reps') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.reps.max}
                </span>
              )}
            </div>
            <span className="text-gray-500">reps</span>
          </>
        )}

        {tracking_type === 'duration' && (
          <>
            <div className="relative">
              <input
                type="number"
                placeholder="Seconds"
                value={setData.duration_seconds || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'duration_seconds', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'duration_seconds');
                  if (validated !== undefined && validated !== setData.duration_seconds) {
                    updateSet(exercise.id, setIndex, 'duration_seconds', validated);
                  }
                }}
                className={`w-24 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.duration_seconds, 'duration_seconds') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
              {isOverLimit(setData.duration_seconds, 'duration_seconds') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.duration_seconds.max}s
                </span>
              )}
            </div>
            <span className="text-gray-500">sec</span>
          </>
        )}

        {tracking_type === 'distance' && (
          <>
            <div className="relative">
              <input
                type="number"
                placeholder="Distance"
                value={setData.distance || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'distance', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'distance');
                  if (validated !== undefined && validated !== setData.distance) {
                    updateSet(exercise.id, setIndex, 'distance', validated);
                  }
                }}
                className={`w-24 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.distance, 'distance') ? 'border-red-500 bg-red-50' : ''
                }`}
                step="0.1"
              />
              {isOverLimit(setData.distance, 'distance') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.distance.max}km
                </span>
              )}
            </div>
            <span className="text-gray-500">km</span>
            <div className="relative">
              <input
                type="number"
                placeholder="Time (s)"
                value={setData.duration_seconds || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'duration_seconds', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'duration_seconds');
                  if (validated !== undefined && validated !== setData.duration_seconds) {
                    updateSet(exercise.id, setIndex, 'duration_seconds', validated);
                  }
                }}
                className={`w-24 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.duration_seconds, 'duration_seconds') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
            </div>
            <span className="text-gray-500">sec</span>
          </>
        )}

        {tracking_type === 'reps_and_time' && (
          <>
            <div className="relative">
              <input
                type="number"
                placeholder="Reps"
                value={setData.reps || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'reps', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'reps');
                  if (validated !== undefined && validated !== setData.reps) {
                    updateSet(exercise.id, setIndex, 'reps', validated);
                  }
                }}
                className={`w-20 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.reps, 'reps') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
              {isOverLimit(setData.reps, 'reps') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.reps.max}
                </span>
              )}
            </div>
            <span className="text-gray-500"><Slash /></span>
            <div className="relative">
              <input
                type="number"
                placeholder="Time (s)"
                value={setData.duration_seconds || ''}
                onChange={(e) => updateSet(exercise.id, setIndex, 'duration_seconds', e.target.value)}
                onBlur={(e) => {
                  const validated = validateNumberInput(e.target.value, 'duration_seconds');
                  if (validated !== undefined && validated !== setData.duration_seconds) {
                    updateSet(exercise.id, setIndex, 'duration_seconds', validated);
                  }
                }}
                className={`w-20 px-3 py-2 border rounded-md ${
                  isOverLimit(setData.duration_seconds, 'duration_seconds') ? 'border-red-500 bg-red-50' : ''
                }`}
              />
              {isOverLimit(setData.duration_seconds, 'duration_seconds') && (
                <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
                  Max {VALIDATION_LIMITS.duration_seconds.max}s
                </span>
              )}
            </div>
            <span className="text-gray-500">sec</span>
          </>
        )}

        <div className="relative">
          <input
            type="number"
            placeholder="RPE"
            value={setData.rpe || ''}
            onChange={(e) => updateSet(exercise.id, setIndex, 'rpe', e.target.value)}
            onBlur={(e) => {
              const validated = validateNumberInput(e.target.value, 'rpe');
              if (validated !== undefined && validated !== setData.rpe) {
                updateSet(exercise.id, setIndex, 'rpe', validated);
              }
            }}
            className={`w-16 px-3 py-2 border rounded-md ${
              isOverLimit(setData.rpe, 'rpe') ? 'border-red-500 bg-red-50' : ''
            }`}
            title="Rate of Perceived Exertion (1-10)"
          />
          {isOverLimit(setData.rpe, 'rpe') && (
            <span className="absolute -top-6 left-0 text-xs text-red-600 whitespace-nowrap">
              1-10
            </span>
          )}
        </div>

        <label className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={setData.is_completed}
            onChange={(e) => updateSet(exercise.id, setIndex, 'is_completed', e.target.checked)}
            className="w-5 h-5"
          />
          <span className="text-sm text-gray-600">✓</span>
        </label>

        <button
          onClick={() => removeSet(exercise.id, setIndex)}
          className="p-2 text-red-500 hover:bg-red-50 rounded-md ml-auto"
          title="Remove set"
        >
          <Trash />
        </button>
      </div>
    );
  };

  if (loading && allExercises.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="flex items-center justify-center py-12">
          <div className="h-12 w-12"><Cardio color='blue'/></div>
          <span className="ml-3 text-gray-600">Loading exercises...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h1 className="text-3xl font-bold mb-6">New Workout</h1>

      {/* Workout Limit Warning */}
      {!loadingLimits && workoutLimitInfo && !workoutLimitInfo.canCreateWorkout && (
        <div className="mb-4 p-4 bg-red-50 border border-red-300 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-800 font-medium">{workoutLimitInfo.message}</p>
            <Button 
              variant="primary" 
              size="small" 
              className="mt-2"
              onClick={() => navigate('/subscription-plans')}
            >
              Upgrade Plan
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Workout Name *</label>
        <input
          type="text"
          value={workout.name}
          onChange={(e) => setWorkout(prev => ({ ...prev, name: e.target.value }))}
          placeholder="e.g., Push Day, Leg Day"
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Muscle Groups</label>
        <div className="flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map(group => (
            <button
              key={group}
              onClick={() => toggleMuscleGroup(group)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                workout.muscle_groups.includes(group)
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Add Exercises *</label>
        
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="text-xs text-gray-500 w-full">Filter by category:</span>
          {MUSCLE_GROUPS.map(cat => (
            <button
              key={cat}
              onClick={() => toggleCategoryFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs ${
                selectedCategories.includes(cat)
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <FontAwesomeIcon icon={faSearch} />
            </span>
            <input
              type="text"
              value={exerciseSearch}
              onChange={(e) => {
                setExerciseSearch(e.target.value);
                setShowExerciseList(true);
              }}
              onFocus={() => setShowExerciseList(true)}
              placeholder="Search exercises..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {showExerciseList && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowExerciseList(false)}
              />
              <div className="absolute z-20 w-full mt-2 bg-white border rounded-lg shadow-lg max-h-64 overflow-y-auto">
                {filteredExercises.length > 0 ? (
                  filteredExercises.map(exercise => (
                    <button
                      key={exercise.id}
                      onClick={() => addExercise(exercise)}
                      className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b last:border-b-0"
                    >
                      <div className="font-medium">{exercise.name}</div>
                      <div className="text-xs text-gray-500">
                        {exercise.category} • {exercise.equipment}
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-3 text-gray-500 text-center">No exercises found</div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Set Limit Warning */}
      {!loadingLimits && setLimitInfo && setLimitInfo.setLimit !== null && (
        <div className={`mb-4 p-4 rounded-lg flex items-start gap-3 ${
          setLimitInfo.remainingSets < 20 
            ? 'bg-orange-50 border border-orange-300' 
            : 'bg-blue-50 border border-blue-300'
        }`}>
          <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
            setLimitInfo.remainingSets < 20 ? 'text-orange-600' : 'text-blue-600'
          }`} />
          <div className="flex-1">
            <p className={`font-medium ${
              setLimitInfo.remainingSets < 20 ? 'text-orange-800' : 'text-blue-800'
            }`}>
              {setLimitInfo.remainingSets} sets remaining this month
              {setLimitInfo.remainingSets < 20 && ' - Running low!'}
            </p>
            {setLimitInfo.remainingSets === 0 && (
              <Button 
                variant="primary" 
                size="small" 
                className="mt-2"
                onClick={() => navigate('/subscription-plans')}
              >
                Upgrade your Plan for more
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="space-y-4 mb-6">
        {workout.exercises.map((exercise) => (
          <div key={exercise.id} className="border rounded-lg p-4 bg-white shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => toggleExerciseExpanded(exercise.id)}
                  className="text-gray-600 hover:text-gray-800 text-xl"
                >
                  {exercise.isExpanded ? '▼' : '▶'}
                </button>
                <div>
                  <h3 className="font-semibold text-lg">{exercise.exercise.name}</h3>
                  <p className="text-xs text-gray-500">
                    {exercise.exercise.category} • {exercise.exercise.equipment}
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeExercise(exercise.id)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md"
                title="Remove exercise"
              >
                ❌
              </button>
            </div>

            {exercise.isExpanded && (
              <div className="space-y-2">
                {exercise.sets.map((setData, setIdx) =>
                  renderSetInputs(exercise, setData, setIdx)
                )}

                <button
                  onClick={() => addSet(exercise.id)}
                  disabled={setLimitInfo ? !setLimitInfo.canAddSets : false}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md w-full justify-center ${
                    setLimitInfo && !setLimitInfo.canAddSets
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'text-blue-600 hover:bg-blue-50'
                  }`}
                  title={setLimitInfo && !setLimitInfo.canAddSets ? 'Monthly set limit reached' : 'Add another set'}
                >
                  <span className="text-xl">+</span>
                  Add Set {setLimitInfo && !setLimitInfo.canAddSets && '🔒'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Workout Notes</label>
        <textarea
          value={workout.notes}
          onChange={(e) => setWorkout(prev => ({ ...prev, notes: e.target.value }))}
          placeholder="How did you feel? Any observations?"
          rows={3}
          className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => handleSaveWorkout(false)}
          disabled={loading || (workoutLimitInfo ? !workoutLimitInfo.canCreateWorkout : false)}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium ${
            loading || (workoutLimitInfo && !workoutLimitInfo.canCreateWorkout) ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? (
            <>
              <Cardio size={24} color='white'/>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={24}/><span>Save Workout</span>
            </>
          )}
        </button>
        <Button
          onClick={() => handleSaveWorkout(true)}
          disabled={true}
          className={`flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? (
            <>
              <Cardio size={24} color='white'/>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <ArchiveRestore size={24} /><span>Save as Template</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}