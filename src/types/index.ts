export interface User {
  id: string;
  telegram_id: string | null;
  username: string;
  display_name: string;
  auth_mode: 'telegram' | 'username';
  created_at: string;
}

export interface Program {
  id: string;
  user_id: string;
  title: string;
  description: string;
  source_json: object;
  is_active: boolean;
  created_at: string;
}

export interface ProgramDay {
  id: string;
  program_id: string;
  day_code: string;
  title: string;
  focus: string;
  notes: string;
  order_index: number;
}

export interface ExerciseTechnique {
  setup?: string;
  execution?: string;
  cue?: string;
  mistakes?: string[];
}

export interface Exercise {
  id: string;
  program_day_id: string;
  name: string;
  sets: number;
  rep_min: number;
  rep_max: number;
  rest_sec: number;
  superset_group: string | null;
  notes: string;
  technique: ExerciseTechnique | null;
  order_index: number;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  program_day_id: string;
  performed_at: string;
  bodyweight: number | null;
  notes: string;
}

export interface SetLog {
  id: string;
  workout_log_id: string;
  exercise_id: string;
  set_index: number;
  weight: number;
  reps: number;
}

// JSON import types
export interface ImportExercise {
  name: string;
  sets: number;
  rep_min: number;
  rep_max: number;
  rest_sec: number;
  superset_group?: string | null;
  notes?: string;
  technique?: ExerciseTechnique;
}

export interface ImportDay {
  day_code: string;
  title: string;
  focus?: string;
  notes?: string;
  exercises: ImportExercise[];
}

export interface ImportProgram {
  title: string;
  description?: string;
  days: ImportDay[];
}
