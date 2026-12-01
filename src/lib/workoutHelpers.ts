// src/lib/workoutHelpers.ts - FULLY TYPED VERSION
import { supabase } from './supabaseClient';

// ===== INTERFACES =====

export interface Exercise {
  id: number;
  name: string;
  category: string;
  equipment: string;
  tracking_type: string;
  execution_mode: string;
  description?: string;
}

// Update the WorkoutSet interface to include set_type
export interface WorkoutSet {
  set_number: number;
  set_type?: 'normal' | 'warmup' | 'dropset' | 'superset' | 'failure'; // ✅ Proper enum type
  weight?: number;
  reps?: number;
  duration_seconds?: number;
  distance?: number;
  rpe?: number;
  rest_seconds?: number;
  is_drop_set?: boolean;
  drop_set_number?: number;
  notes?: string;
  is_completed: boolean;
}

export interface WorkoutExerciseInput {
  exercise_id: number;
  exercise_order: number;
  superset_group?: number;
  notes?: string;
  sets: WorkoutSet[];
}

export interface CreateWorkoutInput {
  name: string;
  muscle_groups: string[];
  workout_type?: string;
  notes?: string;
  exercises: WorkoutExerciseInput[];
}

export interface TemplateExerciseInput {
  exercise_id: number;
  exercise_order: number;
  superset_group?: number;
  target_sets: number;
  target_reps_min: number;
  target_reps_max?: number;
  notes?: string;
}

export interface CreateTemplateInput {
  name: string;
  description?: string;
  is_favorite?: boolean;
  exercises: TemplateExerciseInput[];
}

// Response types from Supabase
export interface SetData {
  id: number;
  set_number: number;
  set_type: string | null;
  weight: number | null;
  reps: number | null;
  duration_seconds: number | null;
  distance: number | null;
  rpe: number | null;
  rest_seconds: number | null;
  is_drop_set: boolean | null;
  drop_set_number: number | null;
  is_completed: boolean;
  notes: string | null;
}

export interface WorkoutExerciseData {
  id: number;
  exercise_id: number;
  exercise_order: number;
  superset_group: number | null;
  notes: string | null;
  exercises: Exercise;
  sets: SetData[];
}

export interface WorkoutData {
  id: number;
  user_id: string;
  template_id: number | null;
  name: string;
  workout_date: string | null;
  start_time: string | null;
  end_time: string | null;
  muscle_groups: string[] | null;
  workout_type: string | null;
  notes: string | null;
  is_template: boolean;
  workout_exercises: WorkoutExerciseData[];
}

export interface TemplateExerciseData {
  id: number;
  exercise_id: number;
  exercise_order: number;
  superset_group: number | null;
  target_sets: number;
  target_reps_min: number;
  target_reps_max: number | null;
  notes: string | null;
  exercises: Exercise;
}

export interface TemplateData {
  id: number;
  user_id: string;
  name: string;
  description: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  workout_template_exercises: TemplateExerciseData[];
}

export interface WorkoutHistoryItem {
  id: number;
  name: string;
  workout_date: string | null;
  start_time: string | null;
  end_time: string | null;
  muscle_groups: string[] | null;
  workout_type: string | null;
  workout_exercises: Array<{
    exercises: Array<{
      name: string;
      category: string;
    }>;
  }>;
}

// ===== FUNCTIONS =====

/**
 * Search exercises by name and optional category filter
 */
export async function searchExercises(
  searchTerm: string = '',
  categories: string[] = []
): Promise<Exercise[]> {
  try {
    let query = supabase
      .from('exercises')
      .select('*')
      .eq('is_custom', false)
      .order('name');

    if (searchTerm) {
      query = query.ilike('name', `%${searchTerm}%`);
    }

    if (categories.length > 0) {
      query = query.in('category', categories);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error searching exercises:', err);
    return [];
  }
}

/**
 * Create a new workout 
 */
export async function createWorkout(
  userId: string,
  workoutData: CreateWorkoutInput
): Promise<{ workoutId: number | null; error: string | null }> {
  try {
    // Step 1: Create workout record
    const { data: workout, error: workoutError } = await supabase
      .from('workouts')
      .insert({
        user_id: userId,
        name: workoutData.name,
        muscle_groups: workoutData.muscle_groups,
        workout_type: workoutData.workout_type,
        notes: workoutData.notes,
        workout_date: new Date().toISOString().split('T')[0],
        start_time: new Date().toISOString(),
        is_template: false,
      })
      .select('id')
      .single();

    if (workoutError) throw workoutError;
    if (!workout) throw new Error('Failed to create workout');

    const workoutId = workout.id;

    // Step 2: Add exercises
    for (const exercise of workoutData.exercises) {
      const { data: workoutExercise, error: exerciseError } = await supabase
        .from('workout_exercises')
        .insert({
          workout_id: workoutId,
          exercise_id: exercise.exercise_id,
          exercise_order: exercise.exercise_order,
          superset_group: exercise.superset_group,
          notes: exercise.notes,
        })
        .select('id')
        .single();

      if (exerciseError) throw exerciseError;
      if (!workoutExercise) throw new Error('Failed to add exercise');

      // Step 3: Add sets
      if (exercise.sets.length > 0) {
        const setsToInsert = exercise.sets.map(set => ({
          workout_exercise_id: workoutExercise.id,
          set_number: set.set_number,
          set_type: set.set_type || 'normal',
          weight: set.weight,
          reps: set.reps,
          duration_seconds: set.duration_seconds,
          distance: set.distance,
          rpe: set.rpe,
          rest_seconds: set.rest_seconds || 90,
          is_drop_set: set.is_drop_set || false,
          drop_set_number: set.drop_set_number,
          notes: set.notes,
          is_completed: set.is_completed,
        }));

        const { error: setsError } = await supabase
          .from('sets')
          .insert(setsToInsert);
        if (setsError) throw setsError;
      }
    }

    return { workoutId, error: null };
  } catch (err) {
    console.error('Error creating workout:', err);
    return {
      workoutId: null,
      error: err instanceof Error ? err.message : 'Failed to create workout',
    };
  }
}

/**
 * Create a workout template (separate from workouts)
 */
export async function createTemplate(
  userId: string,
  templateData: CreateTemplateInput
): Promise<{ templateId: number | null; error: string | null }> {
  try {
    // Step 1: Create template
    const { data: template, error: templateError } = await supabase
      .from('workout_templates')
      .insert({
        user_id: userId,
        name: templateData.name,
        description: templateData.description,
        is_favorite: templateData.is_favorite || false,
      })
      .select('id')
      .single();

    if (templateError) throw templateError;
    if (!template) throw new Error('Failed to create template');

    // Step 2: Add exercises to template
    const exercisesToInsert = templateData.exercises.map(ex => ({
      template_id: template.id,
      exercise_id: ex.exercise_id,
      exercise_order: ex.exercise_order,
      superset_group: ex.superset_group,
      target_sets: ex.target_sets,
      target_reps_min: ex.target_reps_min,
      target_reps_max: ex.target_reps_max,
      notes: ex.notes,
    }));

    const { error: exercisesError } = await supabase
      .from('workout_template_exercises')
      .insert(exercisesToInsert);

    if (exercisesError) throw exercisesError;

    return { templateId: template.id, error: null };
  } catch (err) {
    console.error('Error creating template:', err);
    return {
      templateId: null,
      error: err instanceof Error ? err.message : 'Failed to create template',
    };
  }
}

/**
 * Get user's workout templates
 */
export async function getUserTemplates(userId: string): Promise<{
  data: TemplateData[];
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('workout_templates')
      .select(`
        *,
        workout_template_exercises (
          id,
          exercise_id,
          exercise_order,
          superset_group,
          target_sets,
          target_reps_min,
          target_reps_max,
          notes,
          exercises (
            id,
            name,
            category,
            equipment,
            tracking_type,
            execution_mode,
            description
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data: (data || []) as TemplateData[], error: null };
  } catch (err) {
    console.error('Error fetching templates:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch templates',
    };
  }
}

/**
 * Create workout from template
 */
export async function createWorkoutFromTemplate(
  userId: string,
  templateId: number
): Promise<{ workoutId: number | null; error: string | null }> {
  try {
    // Get template with exercises
    const { data: template, error: templateError } = await supabase
      .from('workout_templates')
      .select(`
        *,
        workout_template_exercises (
          exercise_id,
          exercise_order,
          superset_group,
          target_sets,
          target_reps_min,
          target_reps_max,
          notes
        )
      `)
      .eq('id', templateId)
      .single();

    if (templateError) throw templateError;
    if (!template) throw new Error('Template not found');

    const typedTemplate = template as TemplateData;

    // Create new workout
    const { data: newWorkout, error: workoutError } = await supabase
      .from('workouts')
      .insert({
        user_id: userId,
        template_id: templateId,
        name: typedTemplate.name,
        workout_date: new Date().toISOString().split('T')[0],
        start_time: new Date().toISOString(),
        is_template: false,
      })
      .select('id')
      .single();

    if (workoutError) throw workoutError;
    if (!newWorkout) throw new Error('Failed to create workout from this template');

    // Copy exercises from template
    const exercisesToInsert = typedTemplate.workout_template_exercises.map((ex) => ({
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

    return { workoutId: newWorkout.id, error: null };
  } catch (err) {
    console.error('Error creating workout from template:', err);
    return {
      workoutId: null,
      error: err instanceof Error ? err.message : 'Failed to create workout from template',
    };
  }
}

/**
 * Get active workout with all details
 */
export async function getActiveWorkout(workoutId: number): Promise<{
  data: WorkoutData | null;
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('workouts')
      .select(`
        *,
        workout_exercises (
          id,
          exercise_id,
          exercise_order,
          superset_group,
          notes,
          exercises (
            id,
            name,
            category,
            equipment,
            tracking_type,
            execution_mode,
            description
          ),
          sets (
            id,
            set_number,
            set_type,
            weight,
            reps,
            duration_seconds,
            distance,
            rpe,
            rest_seconds,
            is_drop_set,
            drop_set_number,
            is_completed,
            notes
          )
        )
      `)
      .eq('id', workoutId)
      .single();

    if (error) throw error;

    // Sort exercises by order and sets by set_number
    if (data) {
      const typedData = data as WorkoutData;
      typedData.workout_exercises = typedData.workout_exercises
        .sort((a, b) => a.exercise_order - b.exercise_order)
        .map((ex) => ({
          ...ex,
          sets: ex.sets.sort((a, b) => a.set_number - b.set_number)
        }));
      
      return { data: typedData, error: null };
    }

    return { data: null, error: null };
  } catch (err) {
    console.error('Error fetching workout:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch workout',
    };
  }
}

/**
 * Add a set to a workout exercise
 */
export async function addSetToExercise(
  workoutExerciseId: number,
  setData: Omit<WorkoutSet, 'set_number'>
): Promise<{ data: SetData | null; error: string | null }> {
  try {
    // Get current max set number
    const { data: existingSets, error: fetchError } = await supabase
      .from('sets')
      .select('set_number')
      .eq('workout_exercise_id', workoutExerciseId)
      .order('set_number', { ascending: false })
      .limit(1);

    if (fetchError) throw fetchError;

    const nextSetNumber = existingSets && existingSets.length > 0 
      ? existingSets[0].set_number + 1 
      : 1;

    const { data, error } = await supabase
      .from('sets')
      .insert({
        workout_exercise_id: workoutExerciseId,
        set_number: nextSetNumber,
        set_type: setData.set_type || 'normal',
        weight: setData.weight,
        reps: setData.reps,
        duration_seconds: setData.duration_seconds,
        distance: setData.distance,
        rpe: setData.rpe,
        rest_seconds: setData.rest_seconds || 90,
        is_drop_set: setData.is_drop_set || false,
        drop_set_number: setData.drop_set_number,
        notes: setData.notes,
        is_completed: false,
      })
      .select()
      .single();

    if (error) throw error;
    return { data: data as SetData, error: null };
  } catch (err) {
    console.error('Error adding set:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to add set',
    };
  }
}

/**
 * Update a set
 */
export async function updateSetData(
  setId: number,
  updates: Partial<WorkoutSet>
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('sets')
      .update(updates)
      .eq('id', setId);

    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('Error updating set:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to update set',
    };
  }
}

/**
 * Complete a workout (update end time)
 */
export async function completeWorkout(
  workoutId: number
): Promise<{ error: string | null }> {
  try {
    const endTime = new Date();

    // Update workout with end time
    const { error: updateError } = await supabase
      .from('workouts')
      .update({
        end_time: endTime.toISOString(),
      })
      .eq('id', workoutId);

    if (updateError) throw updateError;

    return { error: null };
  } catch (err) {
    console.error('Error completing workout:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to complete workout',
    };
  }
}

/**
 * Get workout history
 */
export async function getWorkoutHistory(
  userId: string,
  limit: number = 20
): Promise<{ data: WorkoutHistoryItem[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('workouts')
      .select(`
        id,
        name,
        workout_date,
        start_time,
        end_time,
        muscle_groups,
        workout_type,
        workout_exercises (
          exercises (
            name,
            category
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_template', false)
      .order('workout_date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return { data: (data || []) as WorkoutHistoryItem[], error: null };
  } catch (err) {
    console.error('Error fetching workout history:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch history',
    };
  }
}