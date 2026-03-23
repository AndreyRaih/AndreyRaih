declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initDataUnsafe?: {
          user?: {
            id: number;
            username?: string;
            first_name?: string;
          };
        };
        ready: () => void;
        expand: () => void;
        themeParams?: Record<string, string>;
      };
    };
  }
}

export interface TelegramUser {
  id: number;
  username: string;
  first_name: string;
}

export function getTelegramUser(): TelegramUser | null {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return null;

    const user = tg.initDataUnsafe?.user;
    if (!user?.id) return null;

    tg.ready();
    tg.expand();

    return {
      id: user.id,
      username: user.username || `tg_${user.id}`,
      first_name: user.first_name || 'User',
    };
  } catch {
    return null;
  }
}
