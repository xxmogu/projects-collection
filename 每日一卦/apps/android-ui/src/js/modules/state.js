/**
 * 应用状态管理层
 *
 * 职责：
 * - 管理运行时状态（当前页面、主题、收藏、历史、通知设置）
 * - 负责 localStorage 持久化与降级处理
 * - 提供类型安全的状态读取和写入接口
 */

import { LocalStorageBackend, SupabaseStorageBackend } from '../../lib/index';
import { getAuthState, initializeAuth, mergeUserSnapshots } from './auth.js';
import { buildUserDataExport } from './userData.js';

// ============================================================
// 运行时状态（内存）
// ============================================================
export const state = {
  currentPage: 'today',
  theme: 'light',
  favorites: [],
  history: [],
  divinationHistory: [],
  notificationsEnabled: true,
  pushTime: '08:00',
  compassAnimFrame: null,
  dataLoaded: false,
  todayStr: '',
  todayIndex: 1,
  todayDivination: null,
};

// ============================================================
// 旧版 localStorage 键名：仅用于一次性迁移
// ============================================================
const LS_KEYS = Object.freeze({
  THEME: 'iching-theme',
  FAVORITES: 'iching-fav',
  HISTORY: 'iching-hist',
  DIVINATION_HISTORY: 'iching-div-hist',
  NOTIFICATIONS: 'iching-notif',
  PUSH_TIME: 'iching-push-time',
});

const STATE_STORAGE_KEY = 'ui-state';
const INSTALLATION_ID_KEY = 'iching-installation-id';
const localStorageBackend = new LocalStorageBackend('yilan:');
let remoteStorage = null;

function isRemoteStorageConfigured() {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

function getRemoteStorage() {
  if (!isRemoteStorageConfigured()) {return null;}
  if (!remoteStorage) {
    remoteStorage = new SupabaseStorageBackend();
  }
  return remoteStorage;
}

function getInstallationId() {
  try {
    const existing = localStorage.getItem(INSTALLATION_ID_KEY);
    if (existing) {return existing;}
    const created = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(INSTALLATION_ID_KEY, created);
    return created;
  } catch {
    return 'anonymous-session';
  }
}

function stateStorageKey() {
  return `${STATE_STORAGE_KEY}:${getInstallationId()}`;
}

function persistedStateSnapshot() {
  return {
    theme: state.theme,
    favorites: [...state.favorites],
    history: [...state.history],
    divinationHistory: [...state.divinationHistory],
    notificationsEnabled: state.notificationsEnabled,
    pushTime: state.pushTime,
    schemaVersion: 1,
  };
}

export function getPersistedStateSnapshot() {
  return persistedStateSnapshot();
}

function applyPersistedState(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') {return;}
  if (typeof snapshot.theme === 'string') {state.theme = snapshot.theme;}
  if (Array.isArray(snapshot.favorites)) {state.favorites = [...snapshot.favorites];}
  if (Array.isArray(snapshot.history)) {state.history = [...snapshot.history];}
  if (Array.isArray(snapshot.divinationHistory)) {
    state.divinationHistory = [...snapshot.divinationHistory];
  }
  if (typeof snapshot.notificationsEnabled === 'boolean') {
    state.notificationsEnabled = snapshot.notificationsEnabled;
  }
  if (typeof snapshot.pushTime === 'string') {state.pushTime = snapshot.pushTime;}
}

// ============================================================
function loadLegacyStateSnapshot() {
  const snapshot = {};

  try {
    const rawTheme = localStorage.getItem(LS_KEYS.THEME);
    if (rawTheme) {snapshot.theme = rawTheme;}
  } catch { /* ignore */ }

  try {
    const rawFav = localStorage.getItem(LS_KEYS.FAVORITES);
    if (rawFav) {snapshot.favorites = JSON.parse(rawFav);}
  } catch { snapshot.favorites = []; }

  try {
    const rawHist = localStorage.getItem(LS_KEYS.HISTORY);
    if (rawHist) {snapshot.history = JSON.parse(rawHist);}
  } catch { snapshot.history = []; }

  try {
    const rawNotif = localStorage.getItem(LS_KEYS.NOTIFICATIONS);
    if (rawNotif) {snapshot.notificationsEnabled = JSON.parse(rawNotif);}
  } catch { snapshot.notificationsEnabled = true; }

  try {
    const rawTime = localStorage.getItem(LS_KEYS.PUSH_TIME);
    if (rawTime) {snapshot.pushTime = rawTime;}
  } catch { snapshot.pushTime = '08:00'; }

  try {
    const rawDivHist = localStorage.getItem(LS_KEYS.DIVINATION_HISTORY);
    if (rawDivHist) {snapshot.divinationHistory = JSON.parse(rawDivHist);}
  } catch { snapshot.divinationHistory = []; }

  return snapshot;
}

async function saveLocalState() {
  try {
    await localStorageBackend.save(stateStorageKey(), persistedStateSnapshot());
  } catch (e) {
    console.warn('iching: local storage backend save failed', e);
    showStorageWarning();
  }
}

// ============================================================
// 初始化：通过 IStorageBackend 恢复状态
// ============================================================
export async function loadState() {
  try {
    const localState = await localStorageBackend.load(stateStorageKey());
    if (localState) {
      applyPersistedState(localState);
      return;
    }
  } catch (e) {
    console.warn('iching: local storage backend load failed, trying legacy keys', e);
  }

  applyPersistedState(loadLegacyStateSnapshot());
  await saveLocalState();
}

export async function hydrateRemoteState() {
  await initializeAuth();
  const storage = getRemoteStorage();
  if (!storage) {return;}

  try {
    const remoteState = await storage.load(stateStorageKey());
    const localSnapshot = persistedStateSnapshot();
    const mergedState = remoteState
      ? mergeUserSnapshots(localSnapshot, remoteState)
      : localSnapshot;
    applyPersistedState(mergedState);
    await saveLocalState();
    await storage.save(stateStorageKey(), persistedStateSnapshot());
  } catch (e) {
    console.warn('iching: Supabase state hydrate failed, using local state', e);
    window.dispatchEvent(new CustomEvent('iching:toast', {
      detail: { message: '云端同步暂不可用，已使用本地数据' },
    }));
  }
}

async function saveRemoteState() {
  const storage = getRemoteStorage();
  if (!storage) {return;}

  try {
    await storage.save(stateStorageKey(), persistedStateSnapshot());
  } catch (e) {
    console.warn('iching: Supabase state save failed', e);
    window.dispatchEvent(new CustomEvent('iching:toast', {
      detail: { message: '云端保存失败，本地数据已保留' },
    }));
  }
}

// ============================================================
// 持久化：通过 IStorageBackend 写入本地与可选云端
// ============================================================
export function saveState() {
  void saveLocalState();
  void saveRemoteState();
}

/** 存储空间不足警告（去抖动，避免频繁弹出） */
let _storageWarningTimer = null;
function showStorageWarning() {
  if (_storageWarningTimer) {return;}
  _storageWarningTimer = setTimeout(() => { _storageWarningTimer = null; }, 3000);
  // 通过自定义事件通知 UI 层显示 Toast
  window.dispatchEvent(new CustomEvent('iching:toast', {
    detail: { message: '存储空间不足，数据可能无法保存' }
  }));
}

// ============================================================
// 便捷的状态修改方法
// ============================================================

export function setTheme(theme) {
  state.theme = theme;
  saveState();
}

export function toggleFavorite(index) {
  const idx = state.favorites.indexOf(index);
  const isAdded = idx < 0;
  state.favorites = isAdded
    ? [...state.favorites, index]
    : state.favorites.filter((favorite) => favorite !== index);
  saveState();
  return isAdded;
}

export function addHistoryEntry(date, index, name) {
  const exists = state.history.some(r => r.date === date && r.index === index);
  if (!exists) {
    state.history = [...state.history, { date, index, name }].slice(-100);
    saveState();
  }
}

export function setNotificationsEnabled(enabled) {
  state.notificationsEnabled = enabled;
  saveState();
}

export function setPushTime(time) {
  state.pushTime = time;
  saveState();
}

export function addDivinationEntry(type, data) {
  const entry = {
    type,
    timestamp: Date.now(),
    dateStr: new Date().toISOString().slice(0, 10),
    timeStr: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    data
  };
  state.divinationHistory = [entry, ...state.divinationHistory].slice(0, 50);
  saveState();
  return entry;
}

export function clearDivinationHistory() {
  state.divinationHistory = [];
  saveState();
}

export function createUserDataExport() {
  return buildUserDataExport(persistedStateSnapshot());
}

export async function refreshUserAccountState() {
  await initializeAuth();
  await hydrateRemoteState();
  return getAuthState();
}
