import { useState, useEffect } from 'react';
import type { ProgramDay, Exercise, SetLog } from '../types';
import { getExercises, createWorkoutLog, getSetLogs, getLastWorkoutLog } from '../lib/store';
import { ExerciseCard } from '../components/ExerciseCard';

interface Props {
  userId: string;
  day: ProgramDay;
  onBack: () => void;
}

export function WorkoutPage({ userId, day, onBack }: Props) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutLogId, setWorkoutLogId] = useState<string | null>(null);
  const [setLogs, setSetLogs] = useState<SetLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const exs = await getExercises(day.id);
      setExercises(exs);

      // Check for existing workout today or create new
      const last = await getLastWorkoutLog(userId, day.id);
      const today = new Date().toDateString();
      const lastDate = last ? new Date(last.performed_at).toDateString() : null;

      let logId: string;
      if (last && lastDate === today) {
        logId = last.id;
      } else {
        const newLog = await createWorkoutLog(userId, day.id);
        if (!newLog) return;
        logId = newLog.id;
      }

      setWorkoutLogId(logId);
      const logs = await getSetLogs(logId);
      setSetLogs(logs);
      setLoading(false);
    }
    init();
  }, [userId, day]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div
          className="w-8 h-8 border-2 rounded-full animate-spin"
          style={{
            borderColor: 'var(--tg-theme-button-color)',
            borderTopColor: 'transparent',
          }}
        />
      </div>
    );
  }

  // Group exercises by superset
  const grouped: (Exercise | Exercise[])[] = [];
  const supersetMap = new Map<string, Exercise[]>();

  exercises.forEach((ex) => {
    if (ex.superset_group) {
      const group = supersetMap.get(ex.superset_group);
      if (group) {
        group.push(ex);
      } else {
        const newGroup = [ex];
        supersetMap.set(ex.superset_group, newGroup);
        grouped.push(newGroup);
      }
    } else {
      grouped.push(ex);
    }
  });

  return (
    <div className="min-h-screen px-4 py-6 pb-20">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-gray-400 text-sm">
          ← Back
        </button>
        <div>
          <h1 className="text-xl font-bold">
            Day {day.day_code}: {day.title}
          </h1>
          {day.focus && (
            <p className="text-xs text-gray-400">{day.focus}</p>
          )}
        </div>
      </div>

      {day.notes && (
        <p
          className="text-sm text-gray-400 mb-4 p-3 rounded-lg"
          style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
        >
          {day.notes}
        </p>
      )}

      <div className="space-y-1">
        {grouped.map((item, i) => {
          if (Array.isArray(item)) {
            return (
              <div
                key={i}
                className="rounded-xl p-2 mb-2"
                style={{
                  border: '1px solid rgba(225, 112, 85, 0.3)',
                }}
              >
                <p className="text-xs text-center mb-2" style={{ color: '#e17055' }}>
                  Superset {item[0].superset_group}
                </p>
                {item.map((ex) => (
                  <ExerciseCard
                    key={ex.id}
                    exercise={ex}
                    workoutLogId={workoutLogId!}
                    existingSetLogs={setLogs}
                  />
                ))}
              </div>
            );
          }
          return (
            <ExerciseCard
              key={item.id}
              exercise={item}
              workoutLogId={workoutLogId!}
              existingSetLogs={setLogs}
            />
          );
        })}
      </div>
    </div>
  );
}
