// src/lib/analytics/weightHelpers.ts
// FIXED VERSION - Simpler approach using workouts.total_volume
import { supabase } from '../supabaseClient';

export interface VolumeStats {
  totalVolume: number;
  volumeByMuscleGroup: Record<string, number>;
  volumeByExercise: Record<string, number>;
  averageVolumePerWorkout: number;
}

/**
 * Get workout volume statistics
 * SIMPLIFIED: Uses direct queries instead of complex view aggregation
 */
export async function getVolumeStats(
  userId: string,
  startDate: string,
  endDate: string
): Promise<{
  data: VolumeStats | null;
  error: string | null;
}> {
  try {
    console.log('🔍 getVolumeStats called:', { userId, startDate, endDate });

    // Get total volume from workouts (simplest, most reliable)
    const { data: workouts, error: workoutsError } = await supabase
      .from('workouts')
      .select('id, workout_date, total_volume')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate)
      .eq('is_template', false)
      .not('total_volume', 'is', null);

    if (workoutsError) throw workoutsError;

    console.log('📊 Workouts found:', workouts?.length);

    if (!workouts || workouts.length === 0) {
      console.log('⚠️ No workouts found');
      return {
        data: {
          totalVolume: 0,
          volumeByMuscleGroup: {},
          volumeByExercise: {},
          averageVolumePerWorkout: 0,
        },
        error: null,
      };
    }

    // Calculate total volume
    let totalVolume = 0;
    const workoutDates = new Set<string>();
    
    workouts.forEach((w) => {
      totalVolume += w.total_volume ?? 0;
      workoutDates.add(w.workout_date);
    });

    console.log('💰 Total volume calculated:', totalVolume);

    // Get volume by muscle group from view
    const { data: muscleData, error: muscleError } = await supabase
      .from('v_volume_by_muscle_group')
      .select('muscle_group, total_volume')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate);

    if (muscleError) {
      console.error('❌ Muscle group query error:', muscleError);
    }

    //console.log('💪 Muscle group rows:', muscleData?.length);

    // Aggregate muscle group data
    const volumeByMuscleGroup: Record<string, number> = {};
    if (muscleData) {
      muscleData.forEach((row) => {
        const mg = row.muscle_group.toLowerCase(); // Normalize to lowercase
        volumeByMuscleGroup[mg] = (volumeByMuscleGroup[mg] ?? 0) + (row.total_volume ?? 0);
      });
    }

    console.log('💪 Muscle groups:', Object.keys(volumeByMuscleGroup));

    // Get volume by exercise from view
    const { data: exerciseData, error: exerciseError } = await supabase
      .from('v_volume_by_exercise')
      .select('exercise_name, total_volume')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate);

    if (exerciseError) {
      console.error('❌ Exercise query error:', exerciseError);
    }

    //console.log('🏋️ Exercise rows:', exerciseData?.length);

    // Aggregate exercise data
    const volumeByExercise: Record<string, number> = {};
    if (exerciseData) {
      exerciseData.forEach((row) => {
        volumeByExercise[row.exercise_name] = 
          (volumeByExercise[row.exercise_name] ?? 0) + (row.total_volume ?? 0);
      });
    }

    const averageVolumePerWorkout = workoutDates.size > 0 
      ? totalVolume / workoutDates.size 
      : 0;

    const result = {
      totalVolume,
      volumeByMuscleGroup,
      volumeByExercise,
      averageVolumePerWorkout,
    };

    console.log('✅ Final stats:', {
      totalVolume,
      avgPerWorkout: averageVolumePerWorkout,
      muscleGroupCount: Object.keys(volumeByMuscleGroup).length,
      exerciseCount: Object.keys(volumeByExercise).length,
    });

    return { data: result, error: null };
  } catch (err) {
    console.error('❌ Error in getVolumeStats:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch volume stats',
    };
  }
}

/**
 * Get volume progression over time
 */
export async function getVolumeProgression(
  userId: string,
  startDate: string,
  endDate: string,
  groupBy: 'day' | 'week' | 'month' = 'week'
): Promise<{
  data: Array<{ date: string; volume: number }>;
  error: string | null;
}> {
  try {
    console.log('📈 getVolumeProgression called:', { userId, startDate, endDate, groupBy });

    const { data, error } = await supabase
      .from('workouts')
      .select('workout_date, total_volume')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate)
      .eq('is_template', false)
      .not('total_volume', 'is', null)
      .gt('total_volume', 0)
      .order('workout_date');

    if (error) throw error;

    //console.log('📊 Workout rows for progression:', data?.length);

    if (!data || data.length === 0) {
      return { data: [], error: null };
    }

    // Group by specified period
    const volumeByPeriod = new Map<string, number>();

    data.forEach((workout) => {
      const date = new Date(workout.workout_date);
      let periodKey: string;

      if (groupBy === 'day') {
        periodKey = workout.workout_date;
      } else if (groupBy === 'week') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        periodKey = weekStart.toISOString().split('T')[0];
      } else {
        // Month
        periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      const volume = workout.total_volume ?? 0;
      volumeByPeriod.set(periodKey, (volumeByPeriod.get(periodKey) ?? 0) + volume);
    });

    const progression = Array.from(volumeByPeriod.entries())
      .map(([date, volume]) => ({ date, volume }))
      .sort((a, b) => a.date.localeCompare(b.date));

    //console.log('✅ Progression points:', progression.length);

    return { data: progression, error: null };
  } catch (err) {
    console.error('❌ Error fetching progression:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch progression',
    };
  }
}

/**
 * Get volume by muscle group
 */
export async function getVolumeByMuscleGroup(
  userId: string,
  startDate: string,
  endDate: string
): Promise<{
  data: Array<{ muscleGroup: string; volume: number; workoutCount: number }>;
  error: string | null;
}> {
  try {
    console.log('💪 getVolumeByMuscleGroup called:', { userId, startDate, endDate });

    const { data, error } = await supabase
      .from('v_volume_by_muscle_group')
      .select('muscle_group, total_volume, workout_date')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate);

    if (error) throw error;

    //console.log('📊 Muscle group rows:', data?.length);

    if (!data || data.length === 0) {
      return { data: [], error: null };
    }

    // Aggregate by muscle group across all dates
    const groupedData = new Map<string, { volume: number; dates: Set<string> }>();

    data.forEach((row) => {
      const mg = row.muscle_group.toLowerCase(); // Normalize
      const existing = groupedData.get(mg);
      
      if (existing) {
        existing.volume += row.total_volume ?? 0;
        existing.dates.add(row.workout_date);
      } else {
        groupedData.set(mg, {
          volume: row.total_volume ?? 0,
          dates: new Set([row.workout_date]),
        });
      }
    });

    const result = Array.from(groupedData.entries())
      .map(([muscleGroup, { volume, dates }]) => ({
        muscleGroup,
        volume,
        workoutCount: dates.size,
      }))
      .sort((a, b) => b.volume - a.volume);

    console.log('✅ Muscle groups aggregated:', result);

    return { data: result, error: null };
  } catch (err) {
    console.error('❌ Error fetching muscle group data:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch data',
    };
  }
}

/**
 * Get volume by exercise
 */
export async function getVolumeByExercise(
  userId: string,
  startDate: string,
  endDate: string,
  limit: number = 10
): Promise<{
  data: Array<{
    exerciseName: string;
    muscleGroup: string;
    totalVolume: number;
    avgVolumePerSet: number;
    setCount: number;
  }>;
  error: string | null;
}> {
  try {
    console.log('🏋️ getVolumeByExercise called:', { userId, startDate, endDate, limit });

    const { data, error } = await supabase
      .from('v_volume_by_exercise')
      .select('*')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate);

    if (error) throw error;

    //console.log('📊 Exercise rows:', data?.length);

    if (!data || data.length === 0) {
      return { data: [], error: null };
    }

    // Aggregate by exercise across all dates
    const exerciseMap = new Map<string, {
      muscleGroup: string;
      totalVolume: number;
      totalSets: number;
      totalVolumeForAvg: number;
    }>();

    data.forEach((row) => {
      const existing = exerciseMap.get(row.exercise_name);
      
      if (existing) {
        existing.totalVolume += row.total_volume ?? 0;
        existing.totalSets += row.set_count ?? 0;
        existing.totalVolumeForAvg += (row.avg_volume_per_set ?? 0) * (row.set_count ?? 0);
      } else {
        exerciseMap.set(row.exercise_name, {
          muscleGroup: row.muscle_group.toLowerCase(), // Normalize
          totalVolume: row.total_volume ?? 0,
          totalSets: row.set_count ?? 0,
          totalVolumeForAvg: (row.avg_volume_per_set ?? 0) * (row.set_count ?? 0),
        });
      }
    });

    const result = Array.from(exerciseMap.entries())
      .map(([exerciseName, stats]) => ({
        exerciseName,
        muscleGroup: stats.muscleGroup,
        totalVolume: stats.totalVolume,
        setCount: stats.totalSets,
        avgVolumePerSet: stats.totalSets > 0 ? stats.totalVolumeForAvg / stats.totalSets : 0,
      }))
      .sort((a, b) => b.totalVolume - a.totalVolume)
      .slice(0, limit);

    console.log('✅ Exercises aggregated:', result.length);

    return { data: result, error: null };
  } catch (err) {
    console.error('❌ Error fetching exercise data:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch data',
    };
  }
}

/**
 * Get recent volume trend (last 4 weeks)
 */
export async function getRecentVolumeTrend(
  userId: string
): Promise<{
  data: {
    thisWeek: number;
    lastWeek: number;
    twoWeeksAgo: number;
    threeWeeksAgo: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    percentChange: number;
  } | null;
  error: string | null;
}> {
  try {
    const today = new Date();
    const fourWeeksAgo = new Date(today);
    fourWeeksAgo.setDate(today.getDate() - 28);

    const { data, error } = await getVolumeProgression(
      userId,
      fourWeeksAgo.toISOString().split('T')[0],
      today.toISOString().split('T')[0],
      'week'
    );

    if (error) throw error;

    if (!data || data.length === 0) {
      return { data: null, error: null };
    }

    // Get last 4 weeks (in reverse chronological order)
    const weeks = data.slice(-4).reverse();

    const thisWeek = weeks[0]?.volume ?? 0;
    const lastWeek = weeks[1]?.volume ?? 0;
    const twoWeeksAgo = weeks[2]?.volume ?? 0;
    const threeWeeksAgo = weeks[3]?.volume ?? 0;

    // Determine trend
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    const percentChange = lastWeek > 0 ? ((thisWeek - lastWeek) / lastWeek) * 100 : 0;

    if (percentChange > 5) trend = 'increasing';
    else if (percentChange < -5) trend = 'decreasing';

    console.log('📊 Trend calculated:', { thisWeek, lastWeek, trend, percentChange });

    return {
      data: {
        thisWeek,
        lastWeek,
        twoWeeksAgo,
        threeWeeksAgo,
        trend,
        percentChange,
      },
      error: null,
    };
  } catch (err) {
    console.error('Error fetching volume trend:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to fetch trend',
    };
  }
}
// Add to existing interfaces
export interface SubmuscleVolumeData {
  submuscle: string;
  volume: number;
  workoutCount: number;
  exerciseCount: number;
}

/**
 * Get volume breakdown by submuscle for a specific muscle group
 */
export async function getVolumeBySubmuscle(
  userId: string,
  startDate: string,
  endDate: string,
  muscleGroup: string
): Promise<{ 
  data: SubmuscleVolumeData[]; 
  error: string | null 
}> {
  try {
    console.log('🎯 getVolumeBySubmuscle called:', { userId, startDate, endDate, muscleGroup });

    // Query the view we created
    const { data, error } = await supabase
      .from('v_volume_by_submuscle')
      .select('submuscle, total_volume, workout_count, exercise_name')
      .eq('user_id', userId)
      .gte('workout_date', startDate)
      .lte('workout_date', endDate)
      .eq('muscle_group', muscleGroup); // Filter by muscle group (category)

    if (error) throw error;

    console.log('📊 Submuscle rows:', data?.length);

    if (!data || data.length === 0) {
      return { data: [], error: null };
    }

    // Aggregate by submuscle (since we get one row per exercise per date)
    const submuscleMap = new Map<string, {
      volume: number;
      workouts: Set<number>;
      exercises: Set<string>;
    }>();

    data.forEach((row) => {
      const submuscle = row.submuscle;
      const existing = submuscleMap.get(submuscle);
      
      if (existing) {
        existing.volume += row.total_volume ?? 0;
        existing.workouts.add(row.workout_count);
        existing.exercises.add(row.exercise_name);
      } else {
        submuscleMap.set(submuscle, {
          volume: row.total_volume ?? 0,
          workouts: new Set([row.workout_count]),
          exercises: new Set([row.exercise_name]),
        });
      }
    });

    // Convert to array and sort by volume
    const result: SubmuscleVolumeData[] = Array.from(submuscleMap.entries())
      .map(([submuscle, stats]) => ({
        submuscle,
        volume: stats.volume,
        workoutCount: stats.workouts.size,
        exerciseCount: stats.exercises.size,
      }))
      .sort((a, b) => b.volume - a.volume);

    console.log('✅ Submuscles aggregated:', result);

    return { data: result, error: null };
  } catch (err) {
    console.error('❌ Error fetching submuscle volume:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch submuscle data',
    };
  }
}