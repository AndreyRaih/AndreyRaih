import { useState, useEffect } from 'react';
import type { User, Program, ProgramDay } from '../types';
import { getActiveProgram, getProgramDays } from '../lib/store';
import { clearUser } from '../lib/auth';
import { ImportPage } from './ImportPage';
import { WorkoutPage } from './WorkoutPage';

interface Props {
  user: User;
  onLogout: () => void;
}

type View =
  | { type: 'home' }
  | { type: 'import' }
  | { type: 'workout'; day: ProgramDay };

export function HomePage({ user, onLogout }: Props) {
  const [program, setProgram] = useState<Program | null>(null);
  const [days, setDays] = useState<ProgramDay[]>([]);
  const [view, setView] = useState<View>({ type: 'home' });
  const [loading, setLoading] = useState(true);

  const loadProgram = async () => {
    setLoading(true);
    const p = await getActiveProgram(user.id);
    setProgram(p);
    if (p) {
      const d = await getProgramDays(p.id);
      setDays(d);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProgram();
  }, [user.id]);

  if (view.type === 'import') {
    return (
      <ImportPage
        userId={user.id}
        onImported={() => {
          setView({ type: 'home' });
          loadProgram();
        }}
        onBack={() => setView({ type: 'home' })}
      />
    );
  }

  if (view.type === 'workout') {
    return (
      <WorkoutPage
        userId={user.id}
        day={view.day}
        onBack={() => setView({ type: 'home' })}
      />
    );
  }

  const handleLogout = () => {
    clearUser();
    onLogout();
  };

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

  return (
    <div className="min-h-screen px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">Workout Tracker</h1>
          <p className="text-xs text-gray-400">
            {user.display_name}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs text-gray-500 px-3 py-1.5 rounded-lg"
          style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
        >
          Logout
        </button>
      </div>

      {!program ? (
        /* No program */
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">No active program</p>
          <button
            onClick={() => setView({ type: 'import' })}
            className="px-6 py-3 rounded-xl font-medium"
            style={{
              background: 'var(--tg-theme-button-color)',
              color: 'var(--tg-theme-button-text-color)',
            }}
          >
            Import Program
          </button>
        </div>
      ) : (
        /* Program view */
        <div>
          <div
            className="rounded-xl p-4 mb-4"
            style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">{program.title}</h2>
              <button
                onClick={() => setView({ type: 'import' })}
                className="text-xs text-gray-400"
              >
                Replace
              </button>
            </div>
            {program.description && (
              <p className="text-sm text-gray-400 mt-1">{program.description}</p>
            )}
          </div>

          <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">
            Choose Workout
          </h3>

          <div className="space-y-2">
            {days.map((day) => (
              <button
                key={day.id}
                onClick={() => setView({ type: 'workout', day })}
                className="w-full text-left rounded-xl p-4 transition-opacity hover:opacity-90"
                style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold">Day {day.day_code}</span>
                    <span className="text-gray-400 ml-2">{day.title}</span>
                  </div>
                  <span className="text-gray-500 text-lg">→</span>
                </div>
                {day.focus && (
                  <p className="text-xs text-gray-500 mt-1">{day.focus}</p>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
