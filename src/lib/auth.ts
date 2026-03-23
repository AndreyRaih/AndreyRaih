import { supabase } from './supabase';
import { getTelegramUser } from './telegram';
import type { User } from '../types';

const USER_KEY = 'workout_tracker_user';

export function getSavedUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveUser(user: User) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

export async function loginWithTelegram(): Promise<User | null> {
  const tgUser = getTelegramUser();
  if (!tgUser) return null;

  if (!supabase) {
    const localUser: User = {
      id: `tg_${tgUser.id}`,
      telegram_id: String(tgUser.id),
      username: tgUser.username,
      display_name: tgUser.first_name,
      auth_mode: 'telegram',
      created_at: new Date().toISOString(),
    };
    saveUser(localUser);
    return localUser;
  }

  const { data: existing } = await supabase
    .from('users')
    .select('*')
    .eq('telegram_id', String(tgUser.id))
    .single();

  if (existing) {
    saveUser(existing);
    return existing;
  }

  const { data: created, error } = await supabase
    .from('users')
    .insert({
      telegram_id: String(tgUser.id),
      username: tgUser.username,
      display_name: tgUser.first_name,
      auth_mode: 'telegram',
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to create user:', error);
    return null;
  }

  saveUser(created);
  return created;
}

export async function loginWithUsername(username: string): Promise<User | null> {
  const trimmed = username.trim().toLowerCase();
  if (!trimmed) return null;

  if (!supabase) {
    const localUser: User = {
      id: `user_${trimmed}`,
      telegram_id: null,
      username: trimmed,
      display_name: trimmed,
      auth_mode: 'username',
      created_at: new Date().toISOString(),
    };
    saveUser(localUser);
    return localUser;
  }

  const { data: existing } = await supabase
    .from('users')
    .select('*')
    .eq('username', trimmed)
    .eq('auth_mode', 'username')
    .single();

  if (existing) {
    saveUser(existing);
    return existing;
  }

  const { data: created, error } = await supabase
    .from('users')
    .insert({
      username: trimmed,
      display_name: trimmed,
      auth_mode: 'username',
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to create user:', error);
    return null;
  }

  saveUser(created);
  return created;
}
