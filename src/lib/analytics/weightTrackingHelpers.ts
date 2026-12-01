// src/lib/weightTrackingHelpers.ts
import { supabase } from '../supabaseClient';

export type WeightGoalType = 'cut' | 'bulk' | 'maintain';

export interface WeightEntry {
  id: number;
  user_id: string;
  weight_kg: number;
  bmi: number | null;
  recorded_date: string;
  notes?: string;
  photo_url?: string;
  created_at: string;
}

export interface WeightGoal {
  goal_type: WeightGoalType;
  current_weight: number;
  goal_weight: number;
  deadline?: string;
  weekly_target?: number;
}

export interface WeightProgress {
  current_weight: number;
  goal_weight: number;
  starting_weight: number;
  weight_change: number;
  progress_percentage: number;
  weeks_elapsed: number;
  estimated_weeks_remaining: number;
  average_weekly_change: number;
  on_track: boolean;
  bmi: number | null;
}

/**
 * Add a new weight entry
 */
export async function addWeightEntry(
  userId: string,
  weightKg: number,
  notes?: string,
  photoUrl?: string
): Promise<{ data: WeightEntry | null; error: string | null }> {
  try {
    // Get user's height to calculate BMI
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('height_cm, bmi')
      .eq('id', userId)
      .single();

    let bmi: number | null = null;
    if (profile?.height_cm && profile.height_cm > 0) {
      bmi = weightKg / Math.pow(profile.height_cm / 100, 2);
      bmi = Math.round(bmi * 100) / 100; // Round to 2 decimals
    }

    const { data, error } = await supabase
      .from('user_weight_history')
      .insert({
        user_id: userId,
        weight_kg: weightKg,
        bmi,
        recorded_date: new Date().toISOString().split('T')[0],
        notes,
        photo_url: photoUrl,
      })
      .select()
      .single();

    if (error) throw error;

    // Update current weight and BMI in profile
    await supabase
      .from('user_profiles')
      .update({ 
        current_weight: weightKg,
        bmi
      })
      .eq('id', userId);

    return { data: data as WeightEntry, error: null };
  } catch (err) {
    console.error('Error adding weight entry:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to add weight entry',
    };
  }
}

/**
 * Set weight goal
 */
export async function setWeightGoal(
  userId: string,
  goalType: WeightGoalType,
  goalWeightKg: number,
  deadline?: string
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        weight_goal_type: goalType,
        weight_goal_kg: goalWeightKg,
        weight_goal_deadline: deadline || null,
      })
      .eq('id', userId);

    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('Error setting weight goal:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to set weight goal',
    };
  }
}

/**
 * Get weight progress towards goal
 */
export async function getWeightProgress(
  userId: string
): Promise<{ data: WeightProgress | null; error: string | null }> {
  try {
    // Get user profile with goal
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('current_weight, weight_goal_kg, weight_goal_type, weight_goal_deadline, bmi, created_at')
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    // Get starting weight (first entry)
    const { data: firstEntry } = await supabase
      .from('user_weight_history')
      .select('weight_kg, recorded_date')
      .eq('user_id', userId)
      .order('recorded_date', { ascending: true })
      .limit(1)
      .single();

    const currentWeight = profile.current_weight || 0;
    const goalWeight = profile.weight_goal_kg || currentWeight;
    const startingWeight = firstEntry?.weight_kg || currentWeight;
    const weightChange = currentWeight - startingWeight;

    // Calculate progress
    const totalChange = goalWeight - startingWeight;
    const progressPercentage = totalChange !== 0 
      ? Math.round((weightChange / totalChange) * 100) 
      : 0;

    // Calculate time metrics
    const startDate = firstEntry?.recorded_date 
      ? new Date(firstEntry.recorded_date) 
      : new Date(profile.created_at);
    const now = new Date();
    const weeksElapsed = Math.floor((now.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000));

    const averageWeeklyChange = weeksElapsed > 0 ? weightChange / weeksElapsed : 0;
    
    let estimatedWeeksRemaining = 0;
    if (averageWeeklyChange !== 0) {
      const remainingChange = goalWeight - currentWeight;
      estimatedWeeksRemaining = Math.abs(Math.round(remainingChange / averageWeeklyChange));
    }

    // Determine if on track
    let onTrack = true;
    if (profile.weight_goal_deadline && averageWeeklyChange !== 0) {
      const deadline = new Date(profile.weight_goal_deadline);
      const weeksUntilDeadline = Math.floor((deadline.getTime() - now.getTime()) / (7 * 24 * 60 * 60 * 1000));
      
      const remainingChange = Math.abs(goalWeight - currentWeight);
      const requiredWeeklyChange = weeksUntilDeadline > 0 ? remainingChange / weeksUntilDeadline : 0;
      
      // Healthy rate: 0.5-1kg per week for cutting, 0.25-0.5kg for bulking
      const healthyRate = profile.weight_goal_type === 'cut' ? 1 : 0.5;
      
      onTrack = Math.abs(averageWeeklyChange) >= (requiredWeeklyChange * 0.8) && 
                Math.abs(averageWeeklyChange) <= healthyRate;
    }

    return {
      data: {
        current_weight: currentWeight,
        goal_weight: goalWeight,
        starting_weight: startingWeight,
        weight_change: weightChange,
        progress_percentage: Math.min(Math.max(progressPercentage, 0), 100),
        weeks_elapsed: weeksElapsed,
        estimated_weeks_remaining: estimatedWeeksRemaining,
        average_weekly_change: Math.round(averageWeeklyChange * 100) / 100,
        on_track: onTrack,
        bmi: profile.bmi,
      },
      error: null,
    };
  } catch (err) {
    console.error('Error getting weight progress:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to get weight progress',
    };
  }
}

/**
 * Get weight history
 */
export async function getWeightHistory(
  userId: string,
  limit: number = 30
): Promise<{ data: WeightEntry[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('user_weight_history')
      .select('*')
      .eq('user_id', userId)
      .order('recorded_date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return { data: (data || []) as WeightEntry[], error: null };
  } catch (err) {
    console.error('Error fetching weight history:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch weight history',
    };
  }
}

/**
 * Delete weight entry
 */
export async function deleteWeightEntry(
  entryId: number
): Promise<{ error: string | null }> {
  try {
    const { error } = await supabase
      .from('user_weight_history')
      .delete()
      .eq('id', entryId);

    if (error) throw error;
    return { error: null };
  } catch (err) {
    console.error('Error deleting weight entry:', err);
    return {
      error: err instanceof Error ? err.message : 'Failed to delete entry',
    };
  }
}

/**
 * Calculate recommended calorie intake based on goal
 */
export function calculateRecommendedCalories(
  currentWeight: number,
  goalType: WeightGoalType,
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active' = 'moderate'
): number {
  // Base metabolic rate estimation (simplified)
  const bmr = currentWeight * 22; // Rough estimate

  // Activity multipliers
  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
  };

  const maintenanceCalories = bmr * activityMultipliers[activityLevel];

  // Adjust based on goal
  switch (goalType) {
    case 'cut':
      return Math.round(maintenanceCalories - 500); // 500 cal deficit
    case 'bulk':
      return Math.round(maintenanceCalories + 300); // 300 cal surplus
    case 'maintain':
      return Math.round(maintenanceCalories);
  }
}