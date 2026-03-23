import { useState } from 'react';
import type { ExerciseTechnique } from '../types';

interface Props {
  technique: ExerciseTechnique;
}

export function TechniqueCard({ technique }: Props) {
  const [open, setOpen] = useState(false);

  if (!technique.setup && !technique.execution && !technique.cue && !technique.mistakes?.length) {
    return null;
  }

  return (
    <div className="mt-2">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-md"
        style={{
          background: 'rgba(108, 92, 231, 0.15)',
          color: '#a29bfe',
        }}
      >
        <span>{open ? '▾' : '▸'}</span>
        <span>Technique</span>
      </button>

      {open && (
        <div
          className="mt-2 rounded-lg p-3 text-sm space-y-2"
          style={{ background: 'rgba(108, 92, 231, 0.08)' }}
        >
          {technique.setup && (
            <div>
              <span className="font-medium text-xs uppercase tracking-wide" style={{ color: '#6c5ce7' }}>
                Setup
              </span>
              <p className="mt-0.5 text-gray-300 text-xs">{technique.setup}</p>
            </div>
          )}
          {technique.execution && (
            <div>
              <span className="font-medium text-xs uppercase tracking-wide" style={{ color: '#6c5ce7' }}>
                Execution
              </span>
              <p className="mt-0.5 text-gray-300 text-xs">{technique.execution}</p>
            </div>
          )}
          {technique.cue && (
            <div>
              <span className="font-medium text-xs uppercase tracking-wide" style={{ color: '#fdcb6e' }}>
                Cue
              </span>
              <p className="mt-0.5 text-gray-300 text-xs">{technique.cue}</p>
            </div>
          )}
          {technique.mistakes && technique.mistakes.length > 0 && (
            <div>
              <span className="font-medium text-xs uppercase tracking-wide" style={{ color: '#e17055' }}>
                Common Mistakes
              </span>
              <ul className="mt-0.5 text-gray-300 text-xs list-disc list-inside">
                {technique.mistakes.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
