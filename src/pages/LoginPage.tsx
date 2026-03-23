import { useState, useEffect } from 'react';
import { loginWithTelegram, loginWithUsername } from '../lib/auth';
import type { User } from '../types';

interface Props {
  onLogin: (user: User) => void;
}

export function LoginPage({ onLogin }: Props) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Try Telegram auto-login
    loginWithTelegram().then((user) => {
      if (user) {
        onLogin(user);
      } else {
        setLoading(false);
      }
    });
  }, [onLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setError('');
    const user = await loginWithUsername(username);
    if (user) {
      onLogin(user);
    } else {
      setError('Failed to login. Try again.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div
            className="w-8 h-8 border-2 rounded-full animate-spin mx-auto mb-3"
            style={{
              borderColor: 'var(--tg-theme-button-color)',
              borderTopColor: 'transparent',
            }}
          />
          <p className="text-sm text-gray-400">Connecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">Workout Tracker</h1>
          <p className="text-sm text-gray-400">Enter your username to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            autoFocus
            className="w-full px-4 py-3 rounded-xl text-base"
            style={{
              background: 'var(--tg-theme-secondary-bg-color)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--tg-theme-text-color)',
            }}
          />
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-medium text-base transition-opacity hover:opacity-90"
            style={{
              background: 'var(--tg-theme-button-color)',
              color: 'var(--tg-theme-button-text-color)',
            }}
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
