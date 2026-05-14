/**
 * Profile 引擎测试 — 工厂函数
 */

import type { UserProfile } from '../src/core/types';
import { TEST_USER_ID, TEST_PROFILE } from './testData';

/** 创建部分画像数据 */
export function makePartialProfile(overrides?: Partial<UserProfile>): Partial<Readonly<UserProfile>> {
  return {
    ...TEST_PROFILE,
    ...overrides,
  };
}
