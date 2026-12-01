// src/lib/featureAccessHelpers.ts - PROPERLY TYPED VERSION
import { supabase } from './supabaseClient';

// ===== SUBSCRIPTION FEATURES =====
export interface SubscriptionFeatures {
  analytics: boolean;
  weekly_filters: boolean;
  yearly_filters: boolean;
  monthly_history: number;
  workout_templates: boolean;
  template_visibility: 'private' | 'public' | 'none';
  max_workouts_per_month: number | null;
  max_sets_per_month: number | null; // ✅ NEW
  export_data: boolean;
  priority_support: boolean;
  discount_percentage?: number;
}

// ===== ACCOUNT TYPE FEATURES (Social) =====
export interface AccountTypeFeatures {
  can_post: boolean;
  can_follow: boolean;
  can_create_events: boolean;
  can_sell_plans?: boolean;
  can_manage_members?: boolean;
  can_sell_products?: boolean;
}

// ===== COMBINED USER FEATURES =====
export interface UserFeatures {
  subscription: SubscriptionFeatures;
  accountType: AccountTypeFeatures;
  accountTypeName: string;
  isPro: boolean;
  planName: string | null;
  expiresAt: string | null;
}

// ===== LIMIT CHECK RESPONSE TYPES =====
export interface WorkoutLimitCheck {
  canCreateWorkout: boolean;
  currentWorkoutCount: number;
  workoutLimit: number | null;
  currentSetCount: number;
  setLimit: number | null;
  message?: string;
  error?: string;
}

export interface SetLimitCheck {
  canAddSets: boolean;
  currentSetCount: number;
  setLimit: number | null;
  remainingSets: number;
  message?: string;
  error?: string;
}

// ===== SUPABASE QUERY TYPES =====
interface WorkoutWithSets {
  id: number;
  workout_exercises: Array<{
    id: number;
    sets: Array<{
      id: number;
    }>;
  }>;
}

// FREE TIER FEATURES
const FREE_SUBSCRIPTION_FEATURES: SubscriptionFeatures = {
  analytics: true,
  weekly_filters: false,
  yearly_filters: false,
  monthly_history: 2,
  workout_templates: false,
  template_visibility: 'none',
  max_workouts_per_month: 12,
  max_sets_per_month: 300, // ~25 sets per workout avg
  export_data: false,
  priority_support: false,
};

// PRO TIER
const PRO_SUBSCRIPTION_FEATURES: SubscriptionFeatures = {
  analytics: true,
  weekly_filters: true,
  yearly_filters: true,
  monthly_history: 12,
  workout_templates: true,
  template_visibility: 'private',
  max_workouts_per_month: 18,
  max_sets_per_month: 600, // ~33 sets per workout avg
  export_data: true,
  priority_support: true,
};

/**
 * Get user's complete features (subscription + account type)
 */
export async function getUserFeatures(userId: string): Promise<{
  features: UserFeatures;
  error: string | null;
}> {
  try {
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select(`
        *,
        account_types (
          type_name,
          features
        )
      `)
      .eq('id', userId)
      .single();

    if (profileError) throw profileError;

    const accountTypeFeatures = (profile.account_types?.features || {
      can_post: true,
      can_follow: true,
      can_create_events: false,
    }) as AccountTypeFeatures;

    const accountTypeName = profile.account_types?.type_name || 'personal';

    const { data: subscription, error: subError } = await supabase
      .from('user_subscriptions')
      .select(`
        *,
        subscription_plans (
          name,
          features
        )
      `)
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('end_date', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError) throw subError;

    let subscriptionFeatures: SubscriptionFeatures;
    let isPro = false;
    let planName = null;
    let expiresAt = null;

    if (subscription) {
      subscriptionFeatures = PRO_SUBSCRIPTION_FEATURES;
      isPro = true;
      planName = subscription.subscription_plans.name;
      expiresAt = subscription.end_date;
    } else {
      subscriptionFeatures = FREE_SUBSCRIPTION_FEATURES;
    }

    return {
      features: {
        subscription: subscriptionFeatures,
        accountType: accountTypeFeatures,
        accountTypeName,
        isPro,
        planName,
        expiresAt,
      },
      error: null,
    };
  } catch (err) {
    console.error('Error fetching user features:', err);
    
    return {
      features: {
        subscription: FREE_SUBSCRIPTION_FEATURES,
        accountType: {
          can_post: true,
          can_follow: true,
          can_create_events: false,
        },
        accountTypeName: 'personal',
        isPro: false,
        planName: null,
        expiresAt: null,
      },
      error: err instanceof Error ? err.message : 'Failed to fetch features',
    };
  }
}

/**
 * ✅ PROPERLY TYPED: Check if user can create a workout (respects both workout and set limits)
 */
export async function checkWorkoutLimit(userId: string): Promise<WorkoutLimitCheck> {
  try {
    const { features } = await getUserFeatures(userId);
    const maxWorkouts = features.subscription.max_workouts_per_month;
    const maxSets = features.subscription.max_sets_per_month;

    // Pro/Diamond users have unlimited
    if (maxWorkouts === null && maxSets === null) {
      return {
        canCreateWorkout: true,
        currentWorkoutCount: 0,
        workoutLimit: null,
        currentSetCount: 0,
        setLimit: null,
      };
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // Count workouts this month
    const { count: workoutCount, error: workoutError } = await supabase
      .from('workouts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfMonth.toISOString().split('T')[0]);

    if (workoutError) throw workoutError;

    // ✅ PROPERLY TYPED: Count total sets this month
    const { data: workoutsData, error: setsError } = await supabase
      .from('workouts')
      .select(`
        id,
        workout_exercises!inner (
          id,
          sets!inner (
            id
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfMonth.toISOString().split('T')[0]);

    if (setsError) throw setsError;

    // ✅ Calculate total sets with proper typing
    const totalSets = (workoutsData as WorkoutWithSets[] | null)?.reduce((total, workout) => {
      return total + workout.workout_exercises.reduce((exerciseTotal, workoutExercise) => {
        return exerciseTotal + (workoutExercise.sets?.length || 0);
      }, 0);
    }, 0) || 0;

    const currentWorkouts = workoutCount || 0;

    // Check both limits
    const workoutLimitReached = maxWorkouts !== null && currentWorkouts >= maxWorkouts;
    const setLimitReached = maxSets !== null && totalSets >= maxSets;

    if (workoutLimitReached && setLimitReached) {
      return {
        canCreateWorkout: false,
        currentWorkoutCount: currentWorkouts,
        workoutLimit: maxWorkouts,
        currentSetCount: totalSets,
        setLimit: maxSets,
        message: `You've reached both your workout limit (${maxWorkouts}) and set limit (${maxSets}) for this month. Upgrade your Plan for more!`,
      };
    }

    if (workoutLimitReached) {
      return {
        canCreateWorkout: false,
        currentWorkoutCount: currentWorkouts,
        workoutLimit: maxWorkouts,
        currentSetCount: totalSets,
        setLimit: maxSets,
        message: `You've reached your limit of ${maxWorkouts} workouts this month (${totalSets}/${maxSets} sets used). Upgrade your Plan!`,
      };
    }

    if (setLimitReached) {
      return {
        canCreateWorkout: false,
        currentWorkoutCount: currentWorkouts,
        workoutLimit: maxWorkouts,
        currentSetCount: totalSets,
        setLimit: maxSets,
        message: `You've reached your set limit (${maxSets} sets) this month. You have ${maxWorkouts! - currentWorkouts} workouts left, but no sets remaining. Upgrade your Plan!`,
      };
    }

    return {
      canCreateWorkout: true,
      currentWorkoutCount: currentWorkouts,
      workoutLimit: maxWorkouts,
      currentSetCount: totalSets,
      setLimit: maxSets,
      message: `${currentWorkouts}/${maxWorkouts} workouts, ${totalSets}/${maxSets} sets this month`,
    };
  } catch (err) {
    console.error('Error checking workout limit:', err);
    return {
      canCreateWorkout: false,
      currentWorkoutCount: 0,
      workoutLimit: null,
      currentSetCount: 0,
      setLimit: null,
      error: err instanceof Error ? err.message : 'Failed to check limit',
    };
  }
}

/**
 * ✅ PROPERLY TYPED: Check if user can add more sets to current workout
 */
export async function checkSetLimit(
  userId: string,
  additionalSets: number = 1
): Promise<SetLimitCheck> {
  try {
    const { features } = await getUserFeatures(userId);
    const maxSets = features.subscription.max_sets_per_month;

    if (maxSets === null) {
      return {
        canAddSets: true,
        currentSetCount: 0,
        setLimit: null,
        remainingSets: Infinity,
      };
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data: workoutsData, error } = await supabase
      .from('workouts')
      .select(`
        id,
        workout_exercises!inner (
          id,
          sets!inner (
            id
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_template', false)
      .gte('workout_date', startOfMonth.toISOString().split('T')[0]);

    if (error) throw error;

    // ✅ Calculate total sets with proper typing
    const totalSets = (workoutsData as WorkoutWithSets[] | null)?.reduce((total, workout) => {
      return total + workout.workout_exercises.reduce((exerciseTotal, workoutExercise) => {
        return exerciseTotal + (workoutExercise.sets?.length || 0);
      }, 0);
    }, 0) || 0;

    const remainingSets = maxSets - totalSets;
    const canAdd = remainingSets >= additionalSets;

    return {
      canAddSets: canAdd,
      currentSetCount: totalSets,
      setLimit: maxSets,
      remainingSets: Math.max(0, remainingSets),
      message: canAdd 
        ? `${remainingSets} sets remaining this month`
        : `Only ${remainingSets} sets remaining. You need ${additionalSets}. Upgrade your Plan!`,
    };
  } catch (err) {
    console.error('Error checking set limit:', err);
    return {
      canAddSets: false,
      currentSetCount: 0,
      setLimit: null,
      remainingSets: 0,
      error: err instanceof Error ? err.message : 'Failed to check set limit',
    };
  }
}

/**
 * Get available months for analytics (respects monthly_history)
 */
export async function getAvailableAnalyticsMonths(userId: string): Promise<{
  months: Array<{ year: number; month: number; label: string }>;
  error: string | null;
}> {
  try {
    const { features } = await getUserFeatures(userId);
    const monthsBack = features.subscription.monthly_history;

    const months = [];
    const now = new Date();

    for (let i = 0; i < monthsBack; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const label = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      
      months.push({ year, month, label });
    }

    return { months, error: null };
  } catch (err) {
    console.error('Error getting available months:', err);
    return {
      months: [],
      error: err instanceof Error ? err.message : 'Failed to fetch months',
    };
  }
}

/**
 * Check if user can create templates (from subscription)
 */
export async function canCreateTemplate(userId: string): Promise<{
  canCreate: boolean;
  visibility: 'private' | 'public' | 'none';
  message?: string;
}> {
  const { features } = await getUserFeatures(userId);

  if (!features.subscription.workout_templates) {
    return {
      canCreate: false,
      visibility: 'none',
      message: 'Upgrade your Plan to create workout templates',
    };
  }

  return {
    canCreate: true,
    visibility: features.subscription.template_visibility,
  };
}

/**
 * Check if user can export data (from subscription)
 */
export async function canExportData(userId: string): Promise<{
  canExport: boolean;
  message?: string;
}> {
  const { features } = await getUserFeatures(userId);

  if (!features.subscription.export_data) {
    return {
      canExport: false,
      message: 'Upgrade your Plan to export your workout data',
    };
  }

  return { canExport: true };
}