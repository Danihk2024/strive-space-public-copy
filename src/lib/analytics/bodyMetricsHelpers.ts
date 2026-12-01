// src/lib/bodyMetricsHelpers.ts
import { supabase } from '../supabaseClient';

export interface WeightLog {
  id: number;
  user_id: string;
  weight_kg: number;
  bmi?: number;
  measurement_date: string;
  notes?: string;
  photo_url?: string;
  created_at: string;
}

export interface WeightProgress {
  current: number;
  previous: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
}

/**
 * Log user's weight
 */
export async function logWeight(
  userId: string,
  weightKg: number,
  notes?: string
): Promise<{ data: WeightLog | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('weight_logs')
      .insert({
        user_id: userId,
        weight_kg: weightKg,
        measurement_date: new Date().toISOString().split('T')[0],
        notes,
      })
      .select()
      .single();

    if (error) throw error;
    return { data: data as WeightLog, error: null };
  } catch (err) {
    console.error('Error logging weight:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Failed to log weight',
    };
  }
}