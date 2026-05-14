/**
 * ProfileService 单元测试
 */

import { createDefaultProfile, mergeProfiles, mergePreferences } from '../../src/services/ProfileService';
import { DEFAULT_PREFERENCES } from '../../src/core/types';
import { TEST_USER_ID, TEST_PROFILE, TEST_PROFILE_MINIMAL } from '../testData';

describe('createDefaultProfile', () => {
  it('creates profile with default values', () => {
    const profile = createDefaultProfile(TEST_USER_ID);
    expect(profile.userId).toBe(TEST_USER_ID);
    expect(profile.displayName).toBe('易览用户');
    expect(profile.avatarUrl).toBe('');
    expect(profile.preferences).toEqual(DEFAULT_PREFERENCES);
    expect(profile.createdAt).toBeTruthy();
    expect(profile.updatedAt).toBeTruthy();
    expect(Object.isFrozen(profile)).toBe(true);
  });

  it('accepts optional email', () => {
    const profile = createDefaultProfile(TEST_USER_ID, 'user@test.com');
    expect(profile.email).toBe('user@test.com');
  });
});

describe('mergeProfiles', () => {
  it('remote values take precedence', () => {
    const local = { displayName: '本地名称' };
    const remote = { userId: TEST_USER_ID, displayName: '远程名称' };
    const result = mergeProfiles(local, remote);
    expect(result.displayName).toBe('远程名称');
  });

  it('falls back to local when remote is missing', () => {
    const local = { displayName: '本地名称' };
    const remote = { userId: TEST_USER_ID };
    const result = mergeProfiles(local, remote);
    expect(result.displayName).toBe('本地名称');
  });

  it('returns frozen object', () => {
    const result = mergeProfiles({}, { userId: TEST_USER_ID });
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('uses default displayName when both missing', () => {
    const result = mergeProfiles({}, { userId: TEST_USER_ID });
    expect(result.displayName).toBe('易览用户');
  });

  it('merges preferences deeply', () => {
    const local = {
      preferences: { theme: 'dark' as const, notificationsEnabled: false },
    };
    const remote = {
      userId: TEST_USER_ID,
      preferences: { theme: 'light' as const },
    };
    const result = mergeProfiles(local, remote);
    expect(result.preferences.theme).toBe('light');
    expect(result.preferences.notificationsEnabled).toBe(false);
  });

  it('fills defaults for preferences', () => {
    const result = mergeProfiles({}, { userId: TEST_USER_ID });
    expect(result.preferences).toEqual(DEFAULT_PREFERENCES);
  });
});

describe('mergePreferences', () => {
  it('overrides specified fields', () => {
    const current = DEFAULT_PREFERENCES;
    const updates = { theme: 'dark' as const };
    const result = mergePreferences(current, updates);
    expect(result.theme).toBe('dark');
    expect(result.notificationsEnabled).toBe(true);
  });

  it('returns frozen object', () => {
    const result = mergePreferences(DEFAULT_PREFERENCES, {});
    expect(Object.isFrozen(result)).toBe(true);
  });
});
