-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id TEXT UNIQUE,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  auth_mode TEXT NOT NULL CHECK (auth_mode IN ('telegram', 'username')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_telegram_id ON users(telegram_id);
CREATE INDEX idx_users_username ON users(username);

-- Programs table
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  source_json JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_programs_user_active ON programs(user_id, is_active);

-- Program days table
CREATE TABLE IF NOT EXISTS program_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  day_code TEXT NOT NULL,
  title TEXT NOT NULL,
  focus TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  order_index INT NOT NULL DEFAULT 0
);

CREATE INDEX idx_program_days_program ON program_days(program_id);

-- Exercises table
CREATE TABLE IF NOT EXISTS exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_day_id UUID NOT NULL REFERENCES program_days(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sets INT NOT NULL,
  rep_min INT NOT NULL,
  rep_max INT NOT NULL,
  rest_sec INT NOT NULL DEFAULT 60,
  superset_group TEXT,
  notes TEXT DEFAULT '',
  technique JSONB,
  order_index INT NOT NULL DEFAULT 0
);

CREATE INDEX idx_exercises_day ON exercises(program_day_id);

-- Workout logs table
CREATE TABLE IF NOT EXISTS workout_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_day_id UUID NOT NULL REFERENCES program_days(id) ON DELETE CASCADE,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  bodyweight NUMERIC,
  notes TEXT DEFAULT ''
);

CREATE INDEX idx_workout_logs_user_day ON workout_logs(user_id, program_day_id);

-- Set logs table
CREATE TABLE IF NOT EXISTS set_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_log_id UUID NOT NULL REFERENCES workout_logs(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  set_index INT NOT NULL,
  weight NUMERIC NOT NULL DEFAULT 0,
  reps INT NOT NULL DEFAULT 0
);

CREATE INDEX idx_set_logs_workout ON set_logs(workout_log_id);
CREATE INDEX idx_set_logs_exercise ON set_logs(exercise_id);

-- RLS policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE set_logs ENABLE ROW LEVEL SECURITY;

-- For MVP: allow all operations (tighten later)
CREATE POLICY "Allow all on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on programs" ON programs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on program_days" ON program_days FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on exercises" ON exercises FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on workout_logs" ON workout_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on set_logs" ON set_logs FOR ALL USING (true) WITH CHECK (true);
