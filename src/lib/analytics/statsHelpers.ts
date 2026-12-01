// src/lib/analytics/statsHelpers.ts
import { supabase } from '../supabaseClient';

/**
 * Get number of workouts completed this week
 */
export async function getWorkoutsThisWeek(
  userId: string
): Promise<{ data: number; error: string | null }> {
  try {
    // Get start of current week (Sunday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from('workouts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfWeek.toISOString().split('T')[0]);

    if (error) throw error;

    return { data: count || 0, error: null };
  } catch (err) {
    console.error('Error fetching weekly workouts:', err);
    return {
      data: 0,
      error: err instanceof Error ? err.message : 'Failed to fetch weekly workouts',
    };
  }
}

/**
 * Get total volume lifted this month
 */
export async function getVolumeThisMonth(
  userId: string
): Promise<{ data: number; error: string | null }> {
  try {
    // Get start of current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const { data, error } = await supabase
      .from('workouts')
      .select('total_volume')
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfMonth.toISOString().split('T')[0])
      .not('total_volume', 'is', null);

    if (error) throw error;

    const totalVolume = data?.reduce((sum, w) => sum + (w.total_volume || 0), 0) || 0;

    return { data: totalVolume, error: null };
  } catch (err) {
    console.error('Error fetching monthly volume:', err);
    return {
      data: 0,
      error: err instanceof Error ? err.message : 'Failed to fetch monthly volume',
    };
  }
}

/**
 * Get count of personal records
 */
export async function getPersonalRecordsCount(
  userId: string
): Promise<{ data: number; error: string | null }> {
  try {
    const { count, error } = await supabase
      .from('personal_records')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) throw error;

    return { data: count || 0, error: null };
  } catch (err) {
    console.error('Error fetching PR count:', err);
    return {
      data: 0,
      error: err instanceof Error ? err.message : 'Failed to fetch PR count',
    };
  }
}

/**
 * Get current workout streak (consecutive days with workouts)
 */
export async function getCurrentStreak(
  userId: string
): Promise<{ data: number; error: string | null }> {
  try {
    // Get all workout dates in the last 90 days, ordered by date descending
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { data, error } = await supabase
      .from('workouts')
      .select('workout_date')
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', ninetyDaysAgo.toISOString().split('T')[0])
      .order('workout_date', { ascending: false });

    if (error) throw error;
    if (!data || data.length === 0) return { data: 0, error: null };

    // Get unique dates
    const uniqueDates = [...new Set(data.map(w => w.workout_date))].sort().reverse();

    // Check for streak starting from today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let streak = 0;
    const currentDate = new Date(today);

    for (const dateStr of uniqueDates) {
      const workoutDate = new Date(dateStr);
      workoutDate.setHours(0, 0, 0, 0);

      // Check if this workout date matches the current date we're checking
      if (workoutDate.getTime() === currentDate.getTime()) {
        streak++;
        // Move to previous day
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (workoutDate.getTime() < currentDate.getTime()) {
        // Gap in streak, stop counting
        break;
      }
    }

    return { data: streak, error: null };
  } catch (err) {
    console.error('Error calculating streak:', err);
    return {
      data: 0,
      error: err instanceof Error ? err.message : 'Failed to calculate streak',
    };
  }
}

/**
 * Get stats for current month (for analytics summary)
 */
export async function getCurrentMonthStats(
  userId: string
): Promise<{
  data: {
    totalWorkouts: number;
    totalVolume: number;
    avgWorkoutDuration: number;
    muscleGroupsHit: string[];
  } | null;
  error: string | null;
}> {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const { data, error } = await supabase
      .from('workouts')
      .select('total_volume, start_time, end_time, muscle_groups')
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfMonth.toISOString().split('T')[0])
      .not('total_volume', 'is', null);

    if (error) throw error;
    if (!data || data.length === 0) {
      return {
        data: {
          totalWorkouts: 0,
          totalVolume: 0,
          avgWorkoutDuration: 0,
          muscleGroupsHit: [],
        },
        error: null,
      };
    }

    const totalVolume = data.reduce((sum, w) => sum + (w.total_volume || 0), 0);
    
    // Calculate average workout duration
    let totalDuration = 0;
    let workoutsWithDuration = 0;
    data.forEach(w => {
      if (w.start_time && w.end_time) {
        const start = new Date(w.start_time).getTime();
        const end = new Date(w.end_time).getTime();
        totalDuration += (end - start) / 60000; // Convert to minutes
        workoutsWithDuration++;
      }
    });
    const avgWorkoutDuration = workoutsWithDuration > 0 
      ? Math.round(totalDuration / workoutsWithDuration)
      : 0;

    // Get unique muscle groups
    const muscleGroups = new Set<string>();
    data.forEach(w => {
      if (w.muscle_groups) {
        w.muscle_groups.forEach((mg: string) => muscleGroups.add(mg));
      }
    });

    return {
      data: {
        totalWorkouts: data.length,
        totalVolume,
        avgWorkoutDuration,
        muscleGroupsHit: Array.from(muscleGroups),
      },
      error: null,
    };
  } catch (err) {
    console.error('Error fetching month stats:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch month stats',
    };
  }
}