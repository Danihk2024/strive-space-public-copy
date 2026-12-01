// src/lib/analytics/prHelpers.ts - COMPLETE FIXED VERSION
import { supabase } from '../supabaseClient';

// ✅ Context data type
interface PRContextData {
  weight?: number;
  reps?: number;
  volume?: number;
  duration_seconds?: number;
  distance?: number;
  muscle_group?: string;
  submuscle?: string;
}

// ✅ Database return structure
interface DatabasePRResult {
  record_type: string;
  new_value: number;
  old_value: number | null;
  is_pr: boolean;
  context: string;
}

// ✅ Exported return type
export interface PRCheckResult {
  isNewPR: boolean;
  recordType: 'max_weight' | 'max_reps' | 'max_volume' | 'max_duration' | 'max_distance' | 'best_time';
  newValue: number;
  oldValue: number | null;
  improvement: number;
  context?: string;
}

/**
 * Check for personal records using database RPC function
 */
export async function checkForPersonalRecord(
  userId: string,
  exerciseId: number,
  workoutId: number,
  weight: number | null = null,
  reps: number | null = null,
  durationSeconds: number | null = null,
  distance: number | null = null
): Promise<PRCheckResult[]> {
  try {
    const { data, error } = await supabase.rpc('check_and_update_pr', {
      p_user_id: userId,
      p_exercise_id: exerciseId,
      p_workout_id: workoutId,
      p_weight: weight,
      p_reps: reps,
      p_duration_seconds: durationSeconds,
      p_distance: distance,
    });

    if (error) {
      console.error('❌ Database PR check error:', error);
      throw error;
    }

    return (data || []).map((pr: DatabasePRResult) => ({
      isNewPR: pr.is_pr,
      recordType: pr.record_type as PRCheckResult['recordType'],
      newValue: pr.new_value,
      oldValue: pr.old_value,
      improvement: pr.old_value ? 
        ((pr.new_value - pr.old_value) / pr.old_value) * 100 : 
        100,
      context: pr.context || undefined,
    }));
  } catch (err) {
    console.error('❌ Error checking for PR:', err);
    return [];
  }
}

/**
 * Get personal records for a specific exercise
 */
export async function getExercisePersonalRecords(
  userId: string,
  exerciseId: number
): Promise<{
  data: {
    maxWeight: number | null;
    maxReps: number | null;
    maxVolume: number | null;
    maxDuration: number | null;
    maxDistance: number | null;
    bestTime: number | null;
  };
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('personal_records')
      .select('record_type, value')
      .eq('user_id', userId)
      .eq('exercise_id', exerciseId);

    if (error) throw error;

    const typedData = (data || []) as Array<{ record_type: string; value: number }>;

    const records = {
      maxWeight: typedData.find(r => r.record_type === 'max_weight')?.value ?? null,
      maxReps: typedData.find(r => r.record_type === 'max_reps')?.value ?? null,
      maxVolume: typedData.find(r => r.record_type === 'max_volume')?.value ?? null,
      maxDuration: typedData.find(r => r.record_type === 'max_duration')?.value ?? null,
      maxDistance: typedData.find(r => r.record_type === 'max_distance')?.value ?? null,
      bestTime: typedData.find(r => r.record_type === 'best_time')?.value ?? null,
    };

    return { data: records, error: null };
  } catch (err) {
    console.error('Error fetching exercise PRs:', err);
    return {
      data: { 
        maxWeight: null, 
        maxReps: null, 
        maxVolume: null,
        maxDuration: null,
        maxDistance: null,
        bestTime: null
      },
      error: err instanceof Error ? err.message : 'Failed to fetch records',
    };
  }
}

/**
 * Get all personal records for a user (for PR history/stats page)
 */
export async function getUserPersonalRecords(
  userId: string
): Promise<{
  data: Array<{
    id: number;
    exerciseId: number;
    recordType: string;
    value: number;
    achievedDate: string;
    workoutId: number | null;
    contextData: PRContextData | null;  // ✅ FIXED: No more 'any'
  }>;
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('personal_records')
      .select('*')
      .eq('user_id', userId)
      .order('achieved_date', { ascending: false });

    if (error) throw error;

    return { 
      data: (data || []).map(pr => ({
        id: pr.id,
        exerciseId: pr.exercise_id,
        recordType: pr.record_type,
        value: pr.value,
        achievedDate: pr.achieved_date,
        workoutId: pr.workout_id,
        contextData: pr.context_data as PRContextData | null,
      })), 
      error: null 
    };
  } catch (err) {
    console.error('Error fetching user PRs:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch records',
    };
  }
}