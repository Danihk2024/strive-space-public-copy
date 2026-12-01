// lib/analytics/submuscles.ts

export const SUBMUSCLE_MAP = {
  chest: ['upper_chest', 'mid_chest', 'lower_chest'],
  back: ['upper_back', 'mid_back', 'lower_back', 'lats', 'traps'],
  shoulders: ['front_delts', 'side_delts', 'rear_delts'],
  biceps: ['biceps_long_head', 'biceps_short_head', 'brachialis'],
  triceps: ['triceps_long_head', 'triceps_lateral_head', 'triceps_medial_head'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  core: ['upper_abs', 'lower_abs', 'obliques'],
} as const;

export const SUBMUSCLE_LABELS: Record<string, string> = {
  upper_chest: 'Upper Chest',
  mid_chest: 'Mid Chest',
  lower_chest: 'Lower Chest',
  upper_back: 'Upper Back',
  mid_back: 'Mid Back',
  lower_back: 'Lower Back',
  lats: 'Lats',
  traps: 'Traps',
  front_delts: 'Front Delts',
  side_delts: 'Side Delts',
  rear_delts: 'Rear Delts',
  biceps_long_head: 'Biceps Long Head',
  biceps_short_head: 'Biceps Short Head',
  brachialis: 'Brachialis',
  triceps_long_head: 'Triceps Long Head',
  triceps_lateral_head: 'Triceps Lateral',
  triceps_medial_head: 'Triceps Medial',
  quads: 'Quadriceps',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  upper_abs: 'Upper Abs',
  lower_abs: 'Lower Abs',
  obliques: 'Obliques',
};

export type SubmuscleKey = keyof typeof SUBMUSCLE_LABELS;
export type MuscleGroup = keyof typeof SUBMUSCLE_MAP;