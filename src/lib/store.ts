import { supabase } from './supabase';
import type {
  Program,
  ProgramDay,
  Exercise,
  WorkoutLog,
  SetLog,
  ImportProgram,
} from '../types';

// Local storage fallback keys
const PROGRAMS_KEY = 'workout_tracker_programs';
const DAYS_KEY = 'workout_tracker_days';
const EXERCISES_KEY = 'workout_tracker_exercises';
const WORKOUT_LOGS_KEY = 'workout_tracker_workout_logs';
const SET_LOGS_KEY = 'workout_tracker_set_logs';

function getLocal<T>(key: string): T[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function setLocal<T>(key: string, data: T[]) {
  localStorage.setItem(key, JSON.stringify(data));
}

function genId(): string {
  return crypto.randomUUID();
}

// Programs
export async function getActiveProgram(userId: string): Promise<Program | null> {
  if (!supabase) {
    const programs = getLocal<Program>(PROGRAMS_KEY);
    return programs.find((p) => p.user_id === userId && p.is_active) || null;
  }
  const { data } = await supabase
    .from('programs')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .single();
  return data;
}

export async function getProgramDays(programId: string): Promise<ProgramDay[]> {
  if (!supabase) {
    return getLocal<ProgramDay>(DAYS_KEY)
      .filter((d) => d.program_id === programId)
      .sort((a, b) => a.order_index - b.order_index);
  }
  const { data } = await supabase
    .from('program_days')
    .select('*')
    .eq('program_id', programId)
    .order('order_index');
  return data || [];
}

export async function getExercises(dayId: string): Promise<Exercise[]> {
  if (!supabase) {
    return getLocal<Exercise>(EXERCISES_KEY)
      .filter((e) => e.program_day_id === dayId)
      .sort((a, b) => a.order_index - b.order_index);
  }
  const { data } = await supabase
    .from('exercises')
    .select('*')
    .eq('program_day_id', dayId)
    .order('order_index');
  return data || [];
}

// Import program
export async function importProgram(
  userId: string,
  json: ImportProgram
): Promise<Program | null> {
  if (!supabase) {
    // Local mode
    const programs = getLocal<Program>(PROGRAMS_KEY);
    programs.forEach((p) => {
      if (p.user_id === userId) p.is_active = false;
    });

    const programId = genId();
    const program: Program = {
      id: programId,
      user_id: userId,
      title: json.title,
      description: json.description || '',
      source_json: json,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    programs.push(program);
    setLocal(PROGRAMS_KEY, programs);

    const days = getLocal<ProgramDay>(DAYS_KEY);
    const exercises = getLocal<Exercise>(EXERCISES_KEY);

    json.days.forEach((day, dayIdx) => {
      const dayId = genId();
      days.push({
        id: dayId,
        program_id: programId,
        day_code: day.day_code,
        title: day.title,
        focus: day.focus || '',
        notes: day.notes || '',
        order_index: dayIdx,
      });

      day.exercises.forEach((ex, exIdx) => {
        exercises.push({
          id: genId(),
          program_day_id: dayId,
          name: ex.name,
          sets: ex.sets,
          rep_min: ex.rep_min,
          rep_max: ex.rep_max,
          rest_sec: ex.rest_sec,
          superset_group: ex.superset_group || null,
          notes: ex.notes || '',
          technique: ex.technique || null,
          order_index: exIdx,
        });
      });
    });

    setLocal(DAYS_KEY, days);
    setLocal(EXERCISES_KEY, exercises);
    return program;
  }

  // Supabase mode — call edge function
  const { data, error } = await supabase.functions.invoke('import-program', {
    body: { user_id: userId, program: json },
  });

  if (error) {
    console.error('Import failed:', error);
    return null;
  }

  return data?.program || null;
}

// Workout logs
export async function createWorkoutLog(
  userId: string,
  dayId: string,
  bodyweight?: number
): Promise<WorkoutLog | null> {
  const log: WorkoutLog = {
    id: genId(),
    user_id: userId,
    program_day_id: dayId,
    performed_at: new Date().toISOString(),
    bodyweight: bodyweight || null,
    notes: '',
  };

  if (!supabase) {
    const logs = getLocal<WorkoutLog>(WORKOUT_LOGS_KEY);
    logs.push(log);
    setLocal(WORKOUT_LOGS_KEY, logs);
    return log;
  }

  const { data, error } = await supabase
    .from('workout_logs')
    .insert({
      user_id: userId,
      program_day_id: dayId,
      bodyweight: bodyweight || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to create workout log:', error);
    return null;
  }
  return data;
}

export async function saveSetLog(
  workoutLogId: string,
  exerciseId: string,
  setIndex: number,
  weight: number,
  reps: number
): Promise<SetLog | null> {
  if (!supabase) {
    const logs = getLocal<SetLog>(SET_LOGS_KEY);
    const existing = logs.findIndex(
      (l) =>
        l.workout_log_id === workoutLogId &&
        l.exercise_id === exerciseId &&
        l.set_index === setIndex
    );
    const entry: SetLog = {
      id: existing >= 0 ? logs[existing].id : genId(),
      workout_log_id: workoutLogId,
      exercise_id: exerciseId,
      set_index: setIndex,
      weight,
      reps,
    };
    if (existing >= 0) {
      logs[existing] = entry;
    } else {
      logs.push(entry);
    }
    setLocal(SET_LOGS_KEY, logs);
    return entry;
  }

  // Upsert in supabase
  const { data: existingData } = await supabase
    .from('set_logs')
    .select('id')
    .eq('workout_log_id', workoutLogId)
    .eq('exercise_id', exerciseId)
    .eq('set_index', setIndex)
    .single();

  if (existingData) {
    const { data, error } = await supabase
      .from('set_logs')
      .update({ weight, reps })
      .eq('id', existingData.id)
      .select()
      .single();
    if (error) console.error('Failed to update set:', error);
    return data;
  }

  const { data, error } = await supabase
    .from('set_logs')
    .insert({
      workout_log_id: workoutLogId,
      exercise_id: exerciseId,
      set_index: setIndex,
      weight,
      reps,
    })
    .select()
    .single();

  if (error) console.error('Failed to save set:', error);
  return data;
}

export async function getSetLogs(workoutLogId: string): Promise<SetLog[]> {
  if (!supabase) {
    return getLocal<SetLog>(SET_LOGS_KEY).filter(
      (l) => l.workout_log_id === workoutLogId
    );
  }
  const { data } = await supabase
    .from('set_logs')
    .select('*')
    .eq('workout_log_id', workoutLogId);
  return data || [];
}

export async function getLastWorkoutLog(
  userId: string,
  dayId: string
): Promise<WorkoutLog | null> {
  if (!supabase) {
    const logs = getLocal<WorkoutLog>(WORKOUT_LOGS_KEY)
      .filter((l) => l.user_id === userId && l.program_day_id === dayId)
      .sort((a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime());
    return logs[0] || null;
  }
  const { data } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .eq('program_day_id', dayId)
    .order('performed_at', { ascending: false })
    .limit(1)
    .single();
  return data;
}
