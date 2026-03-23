import { useState, useEffect } from 'react';
import type { Exercise, SetLog } from '../types';
import { saveSetLog } from '../lib/store';
import { TechniqueCard } from './TechniqueCard';

interface Props {
  exercise: Exercise;
  workoutLogId: string;
  existingSetLogs: SetLog[];
}

interface SetState {
  weight: string;
  reps: string;
  saved: boolean;
}

export function ExerciseCard({ exercise, workoutLogId, existingSetLogs }: Props) {
  const [sets, setSets] = useState<SetState[]>([]);

  useEffect(() => {
    const initial: SetState[] = [];
    for (let i = 0; i < exercise.sets; i++) {
      const existing = existingSetLogs.find(
        (l) => l.exercise_id === exercise.id && l.set_index === i
      );
      initial.push({
        weight: existing ? String(existing.weight) : '',
        reps: existing ? String(existing.reps) : '',
        saved: !!existing,
      });
    }
    setSets(initial);
  }, [exercise, existingSetLogs]);

  const handleSave = async (index: number) => {
    const set = sets[index];
    const weight = parseFloat(set.weight) || 0;
    const reps = parseInt(set.reps) || 0;
    if (reps === 0) return;

    await saveSetLog(workoutLogId, exercise.id, index, weight, reps);
    setSets((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], saved: true };
      return next;
    });
  };

  const updateSet = (index: number, field: 'weight' | 'reps', value: string) => {
    setSets((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value, saved: false };
      return next;
    });
  };

  const supersetBadge = exercise.superset_group ? (
    <span
      className="text-xs px-1.5 py-0.5 rounded"
      style={{ background: '#e17055', color: '#fff' }}
    >
      {exercise.superset_group}
    </span>
  ) : null;

  return (
    <div
      className="rounded-xl p-4 mb-3"
      style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-base">{exercise.name}</h3>
          {supersetBadge}
        </div>
        <span className="text-xs text-gray-400">
          {exercise.sets} x {exercise.rep_min}
          {exercise.rep_max !== exercise.rep_min && `-${exercise.rep_max}`}
        </span>
      </div>

      {exercise.notes && (
        <p className="text-xs text-gray-400 mt-1">{exercise.notes}</p>
      )}

      {exercise.technique && <TechniqueCard technique={exercise.technique} />}

      <div className="mt-3 space-y-2">
        {sets.map((set, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-6">#{i + 1}</span>
            <input
              type="number"
              placeholder="kg"
              value={set.weight}
              onChange={(e) => updateSet(i, 'weight', e.target.value)}
              className="w-20 px-2 py-1.5 rounded-md text-sm text-center"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--tg-theme-text-color)',
              }}
            />
            <span className="text-gray-500 text-xs">x</span>
            <input
              type="number"
              placeholder="reps"
              value={set.reps}
              onChange={(e) => updateSet(i, 'reps', e.target.value)}
              className="w-20 px-2 py-1.5 rounded-md text-sm text-center"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--tg-theme-text-color)',
              }}
            />
            <button
              onClick={() => handleSave(i)}
              className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors"
              style={{
                background: set.saved
                  ? 'rgba(0, 184, 148, 0.2)'
                  : 'var(--tg-theme-button-color)',
                color: set.saved ? '#00b894' : 'var(--tg-theme-button-text-color)',
              }}
            >
              {set.saved ? '✓' : 'Save'}
            </button>
          </div>
        ))}
      </div>

      {exercise.rest_sec > 0 && (
        <p className="text-xs text-gray-500 mt-2">Rest: {exercise.rest_sec}s</p>
      )}
    </div>
  );
}
