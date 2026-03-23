import { useState, useCallback } from 'react';
import { getSavedUser } from './lib/auth';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(getSavedUser);

  const handleLogin = useCallback((u: User) => {
    setUser(u);
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
  }, []);

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return <HomePage user={user} onLogout={handleLogout} />;
}

export default App;
