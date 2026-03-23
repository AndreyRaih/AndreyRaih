import { useState, useRef } from 'react';
import { importProgram } from '../lib/store';
import type { ImportProgram } from '../types';

interface Props {
  userId: string;
  onImported: () => void;
  onBack: () => void;
}

export function ImportPage({ userId, onImported, onBack }: Props) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ImportProgram | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const validate = (json: unknown): ImportProgram | null => {
    if (!json || typeof json !== 'object') return null;
    const obj = json as Record<string, unknown>;

    if (!obj.title || typeof obj.title !== 'string') {
      setError('Missing "title" field');
      return null;
    }
    if (!Array.isArray(obj.days) || obj.days.length === 0) {
      setError('Missing or empty "days" array');
      return null;
    }

    for (const day of obj.days) {
      if (!day.day_code || !day.title) {
        setError('Each day must have "day_code" and "title"');
        return null;
      }
      if (!Array.isArray(day.exercises) || day.exercises.length === 0) {
        setError(`Day "${day.day_code}" has no exercises`);
        return null;
      }
      for (const ex of day.exercises) {
        if (!ex.name || ex.sets == null || ex.rep_min == null || ex.rep_max == null) {
          setError(`Exercise missing required fields (name, sets, rep_min, rep_max)`);
          return null;
        }
      }
    }

    return json as ImportProgram;
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const json = JSON.parse(evt.target?.result as string);
        const valid = validate(json);
        if (valid) setPreview(valid);
      } catch {
        setError('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handlePaste = () => {
    navigator.clipboard
      .readText()
      .then((text) => {
        try {
          const json = JSON.parse(text);
          const valid = validate(json);
          if (valid) setPreview(valid);
        } catch {
          setError('Invalid JSON in clipboard');
        }
      })
      .catch(() => setError('Cannot read clipboard'));
  };

  const handleImport = async () => {
    if (!preview) return;
    setLoading(true);
    const result = await importProgram(userId, preview);
    setLoading(false);

    if (result) {
      onImported();
    } else {
      setError('Import failed. Try again.');
    }
  };

  return (
    <div className="min-h-screen px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-gray-400 text-sm">
          ← Back
        </button>
        <h1 className="text-xl font-bold">Import Program</h1>
      </div>

      {!preview ? (
        <div className="space-y-4">
          <div
            className="rounded-xl p-8 text-center cursor-pointer"
            style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
            onClick={() => fileRef.current?.click()}
          >
            <p className="text-gray-400 mb-2">Tap to select JSON file</p>
            <p className="text-xs text-gray-500">or use paste button below</p>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFile}
              className="hidden"
            />
          </div>

          <button
            onClick={handlePaste}
            className="w-full py-3 rounded-xl font-medium text-sm"
            style={{
              background: 'var(--tg-theme-secondary-bg-color)',
              color: 'var(--tg-theme-text-color)',
            }}
          >
            Paste from clipboard
          </button>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className="rounded-xl p-4"
            style={{ background: 'var(--tg-theme-secondary-bg-color)' }}
          >
            <h2 className="font-semibold text-lg">{preview.title}</h2>
            {preview.description && (
              <p className="text-sm text-gray-400 mt-1">{preview.description}</p>
            )}
            <div className="mt-3 space-y-2">
              {preview.days.map((day) => (
                <div
                  key={day.day_code}
                  className="flex items-center justify-between text-sm"
                >
                  <span>
                    Day {day.day_code}: {day.title}
                  </span>
                  <span className="text-gray-500">
                    {day.exercises.length} exercises
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setPreview(null);
                setError('');
              }}
              className="flex-1 py-3 rounded-xl font-medium text-sm"
              style={{
                background: 'var(--tg-theme-secondary-bg-color)',
                color: 'var(--tg-theme-text-color)',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={loading}
              className="flex-1 py-3 rounded-xl font-medium text-sm transition-opacity disabled:opacity-50"
              style={{
                background: 'var(--tg-theme-button-color)',
                color: 'var(--tg-theme-button-text-color)',
              }}
            >
              {loading ? 'Importing...' : 'Import'}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
