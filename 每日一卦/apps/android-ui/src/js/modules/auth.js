import {
  clearSupabaseSessionCache,
  ensureSupabaseSession,
  getSupabase,
  isSupabaseConfigured,
} from '../../lib/index';

const INITIAL_AUTH_STATE = Object.freeze({
  configured: false,
  loading: false,
  userId: null,
  email: null,
  isAnonymous: true,
  lastError: null,
});

let authState = { ...INITIAL_AUTH_STATE, configured: isSupabaseConfigured() };
const listeners = new Set();
let initialized = false;

function publish(nextState) {
  authState = Object.freeze({
    ...authState,
    ...nextState,
    configured: isSupabaseConfigured(),
  });
  listeners.forEach((listener) => listener(authState));
  window.dispatchEvent(new CustomEvent('iching:auth-changed', { detail: authState }));
  return authState;
}

function userToState(user) {
  return {
    userId: user?.id ?? null,
    email: user?.email ?? null,
    isAnonymous: user?.is_anonymous !== false,
  };
}

function normalizeAuthError(error) {
  if (!error) {return '账号操作失败，请稍后重试';}
  const message = String(error.message || error);
  if (message.includes('Invalid login credentials')) {return '邮箱或密码不正确';}
  if (message.includes('Password should be')) {return '密码长度不足，请至少输入 6 位';}
  if (message.includes('User already registered')) {return '该邮箱已注册，请直接登录';}
  if (message.includes('Email rate limit exceeded')) {return '邮件发送过于频繁，请稍后再试';}
  return message;
}

export function getAuthState() {
  return authState;
}

export function subscribeAuthState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function initializeAuth() {
  if (!isSupabaseConfigured()) {
    publish({ configured: false, loading: false, lastError: null });
    return authState;
  }

  publish({ loading: true, lastError: null });

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.getSession();
    if (error) {throw error;}

    if (!initialized) {
      initialized = true;
      supabase.auth.onAuthStateChange((_event, session) => {
        clearSupabaseSessionCache();
        publish({
          ...userToState(session?.user),
          loading: false,
          lastError: null,
        });
      });
    }

    if (data.session?.user) {
      publish({ ...userToState(data.session.user), loading: false, lastError: null });
      return authState;
    }

    const userId = await ensureSupabaseSession();
    const { data: userData } = await supabase.auth.getUser();
    publish({
      ...userToState(userData.user ?? { id: userId, is_anonymous: true }),
      loading: false,
      lastError: null,
    });
    return authState;
  } catch (error) {
    publish({ loading: false, lastError: normalizeAuthError(error) });
    return authState;
  }
}

export async function signInWithEmail(email, password) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase 尚未配置，无法登录');
  }

  publish({ loading: true, lastError: null });
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    const message = normalizeAuthError(error);
    publish({ loading: false, lastError: message });
    throw new Error(message);
  }

  clearSupabaseSessionCache();
  publish({ ...userToState(data.user), loading: false, lastError: null });
  return authState;
}

export async function signUpWithEmail(email, password) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase 尚未配置，无法注册');
  }

  publish({ loading: true, lastError: null });
  const supabase = getSupabase();
  const trimmedEmail = email.trim();
  const current = await supabase.auth.getUser();
  const currentUser = current.data.user;
  const shouldUpgrade = Boolean(currentUser?.is_anonymous);
  const authCall = shouldUpgrade
    ? supabase.auth.updateUser({ email: trimmedEmail, password })
    : supabase.auth.signUp({ email: trimmedEmail, password });

  const { data, error } = await authCall;
  if (error) {
    const message = normalizeAuthError(error);
    publish({ loading: false, lastError: message });
    throw new Error(message);
  }

  clearSupabaseSessionCache();
  const user = data.user ?? currentUser;
  publish({ ...userToState(user), isAnonymous: user?.is_anonymous !== false, loading: false, lastError: null });
  return authState;
}

export async function signOut() {
  if (!isSupabaseConfigured()) {
    publish({ ...INITIAL_AUTH_STATE, configured: false });
    return authState;
  }

  publish({ loading: true, lastError: null });
  const supabase = getSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) {
    const message = normalizeAuthError(error);
    publish({ loading: false, lastError: message });
    throw new Error(message);
  }

  clearSupabaseSessionCache();
  await ensureSupabaseSession();
  const { data } = await supabase.auth.getUser();
  publish({ ...userToState(data.user), loading: false, lastError: null });
  return authState;
}

export function validateAuthForm(email, password) {
  const trimmedEmail = String(email || '').trim();
  const rawPassword = String(password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return '请输入有效邮箱';
  }
  if (rawPassword.length < 6) {
    return '密码至少需要 6 位';
  }
  return null;
}

export function mergeUserSnapshots(localSnapshot = {}, remoteSnapshot = {}) {
  const favorites = Array.from(new Set([
    ...(Array.isArray(remoteSnapshot.favorites) ? remoteSnapshot.favorites : []),
    ...(Array.isArray(localSnapshot.favorites) ? localSnapshot.favorites : []),
  ]));

  const mergeTimed = (a, b, limit) => [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]
    .sort((left, right) => (right.timestamp ?? Date.parse(right.date || 0) ?? 0) - (left.timestamp ?? Date.parse(left.date || 0) ?? 0))
    .filter((item, index, all) => {
      const key = JSON.stringify(item);
      return all.findIndex((candidate) => JSON.stringify(candidate) === key) === index;
    })
    .slice(0, limit);

  return {
    ...remoteSnapshot,
    ...localSnapshot,
    favorites,
    history: mergeTimed(remoteSnapshot.history, localSnapshot.history, 100),
    divinationHistory: mergeTimed(remoteSnapshot.divinationHistory, localSnapshot.divinationHistory, 50),
    theme: localSnapshot.theme ?? remoteSnapshot.theme ?? 'light',
    notificationsEnabled: localSnapshot.notificationsEnabled ?? remoteSnapshot.notificationsEnabled ?? true,
    pushTime: localSnapshot.pushTime ?? remoteSnapshot.pushTime ?? '08:00',
    schemaVersion: 1,
  };
}
