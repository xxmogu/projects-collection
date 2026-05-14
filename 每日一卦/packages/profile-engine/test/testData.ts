/**
 * Profile 引擎测试 — 固定测试数据
 */

import type { UserProfile, UserPreferences } from '../src/core/types';

export const TEST_USER_ID = 'c9b1a2d3-e4f5-6789-abcd-ef0123456789';

export const TEST_PROFILE: Readonly<UserProfile> = Object.freeze({
  userId: TEST_USER_ID,
  displayName: '测试用户',
  avatarUrl: 'https://example.com/avatar.png',
  email: 'test@example.com',
  preferences: Object.freeze({
    theme: 'dark' as const,
    notificationsEnabled: false,
    pushTime: '09:00',
    language: 'zh-CN' as const,
  }),
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-05-13T00:00:00.000Z',
});

export const TEST_PROFILE_MINIMAL: Readonly<UserProfile> = Object.freeze({
  userId: TEST_USER_ID,
  displayName: '易览用户',
  avatarUrl: '',
  email: '',
  preferences: Object.freeze({
    theme: 'light' as const,
    notificationsEnabled: true,
    pushTime: '08:00',
    language: 'zh-CN' as const,
  }),
  createdAt: '2026-05-13T00:00:00.000Z',
  updatedAt: '2026-05-13T00:00:00.000Z',
});

export const TEST_VALID_PREFERENCES: Readonly<UserPreferences> = Object.freeze({
  theme: 'dark',
  notificationsEnabled: true,
  pushTime: '07:30',
  language: 'en',
});
