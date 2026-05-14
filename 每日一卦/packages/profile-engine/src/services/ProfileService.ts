/**
 * 客户画像服务 — 画像 CRUD 与合并逻辑
 * Profile service — profile CRUD and merge logic
 */

import type { UserProfile, UserPreferences } from '../core/types';
import { DEFAULT_PREFERENCES } from '../core/types';

/** 创建默认画像（用于新用户注册时） */
export function createDefaultProfile(userId: string, email?: string): Readonly<UserProfile> {
  const now = new Date().toISOString();
  return Object.freeze({
    userId,
    displayName: '易览用户',
    avatarUrl: '',
    email: email ?? '',
    preferences: DEFAULT_PREFERENCES,
    createdAt: now,
    updatedAt: now,
  });
}

/** 合并本地和远程画像（远程优先） */
export function mergeProfiles(
  local: Partial<Readonly<UserProfile>>,
  remote: Partial<Readonly<UserProfile>>
): Readonly<UserProfile> {
  const userId = remote.userId ?? local.userId ?? '';
  const now = new Date().toISOString();

  return Object.freeze({
    userId,
    displayName: remote.displayName ?? local.displayName ?? '易览用户',
    avatarUrl: remote.avatarUrl ?? local.avatarUrl ?? '',
    email: remote.email ?? local.email ?? '',
    preferences: Object.freeze({
      ...DEFAULT_PREFERENCES,
      ...local.preferences,
      ...remote.preferences,
    }),
    createdAt: remote.createdAt ?? local.createdAt ?? now,
    updatedAt: now,
  });
}

/** 合并偏好设置（增量更新） */
export function mergePreferences(
  current: Readonly<UserPreferences>,
  updates: Partial<Readonly<UserPreferences>>
): Readonly<UserPreferences> {
  return Object.freeze({
    ...current,
    ...updates,
  });
}
