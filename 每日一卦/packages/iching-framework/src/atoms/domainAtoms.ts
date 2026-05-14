/**
 * 领域原子定义
 *
 * 每个领域 Atom 独立管理一个应用状态片段。
 * 所有 Atom 通过 AtomStore 统一注册与查找。
 */

import { Atom } from './Atom';
import { AtomStore } from './AtomStore';
import type { DivinationResult, HexagramReading } from '../core/types';

// ============================================================
// Atom Key 常量
// ============================================================

export const AtomKeys = {
  /** 今日卦象结果 */
  DAILY_RESULT: 'daily:result',
  /** 今日卦象解读 */
  DAILY_READING: 'daily:reading',
  /** 当前日期 (YYYY-MM-DD) */
  CURRENT_DATE: 'app:currentDate',
  /** 已收藏卦象序号列表 */
  FAVORITES: 'user:favorites',
  /** 通知设置 */
  NOTIFICATION_SETTINGS: 'user:notificationSettings',
  /** 当前主题 ('light' | 'dark') */
  THEME: 'app:theme',
  /** 卦象数据是否已初始化 */
  DATA_INITIALIZED: 'data:initialized',
  /** 卦象缓存 (日期 → index) */
  HEXAGRAM_CACHE: 'data:hexagramCache',
} as const;

// ============================================================
// Atom 工厂函数
// ============================================================

export function createDailyResultAtom(): Atom<DivinationResult | null> {
  return new Atom<DivinationResult | null>(null);
}

export function createDailyReadingAtom(): Atom<HexagramReading | null> {
  return new Atom<HexagramReading | null>(null);
}

export function createCurrentDateAtom(): Atom<string> {
  return new Atom<string>(new Date().toISOString().slice(0, 10));
}

export function createFavoritesAtom(): Atom<readonly number[]> {
  return new Atom<readonly number[]>(Object.freeze([]));
}

export function createNotificationSettingsAtom(): Atom<NotificationSettings> {
  return new Atom<NotificationSettings>({
    enabled: true,
    pushTime: '08:00',
    timezone: 'Asia/Shanghai',
  });
}

export function createThemeAtom(): Atom<'light' | 'dark'> {
  return new Atom<'light' | 'dark'>('light');
}

export function createDataInitializedAtom(): Atom<boolean> {
  return new Atom<boolean>(false);
}

export function createHexagramCacheAtom(): Atom<ReadonlyMap<string, number>> {
  return new Atom<ReadonlyMap<string, number>>(new Map());
}

// ============================================================
// 辅助类型
// ============================================================

export interface NotificationSettings {
  readonly enabled: boolean;
  readonly pushTime: string;
  readonly timezone: string;
}

// ============================================================
// 注册初始化
// ============================================================

/**
 * 注册所有领域原子到 AtomStore
 * 应用启动时调用一次。
 */
export function registerDomainAtoms(store: AtomStore = AtomStore.instance): void {
  const registrations: [string, Atom<unknown>][] = [
    [AtomKeys.DAILY_RESULT, createDailyResultAtom() as Atom<unknown>],
    [AtomKeys.DAILY_READING, createDailyReadingAtom() as Atom<unknown>],
    [AtomKeys.CURRENT_DATE, createCurrentDateAtom() as Atom<unknown>],
    [AtomKeys.FAVORITES, createFavoritesAtom() as Atom<unknown>],
    [AtomKeys.NOTIFICATION_SETTINGS, createNotificationSettingsAtom() as Atom<unknown>],
    [AtomKeys.THEME, createThemeAtom() as Atom<unknown>],
    [AtomKeys.DATA_INITIALIZED, createDataInitializedAtom() as Atom<unknown>],
    [AtomKeys.HEXAGRAM_CACHE, createHexagramCacheAtom() as Atom<unknown>],
  ];

  for (const [key, atom] of registrations) {
    if (!store.has(key)) {
      store.register(key, atom);
    }
  }
}
