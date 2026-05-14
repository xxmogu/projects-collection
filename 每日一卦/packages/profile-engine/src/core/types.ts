/**
 * 客户画像引擎 — 核心类型定义
 * Profile engine — core type definitions
 */

/** 用户偏好设置 */
export interface UserPreferences {
  /** 主题（light/dark） */
  readonly theme: 'light' | 'dark';
  /** 是否启用推送通知 */
  readonly notificationsEnabled: boolean;
  /** 推送时间（HH:mm 格式） */
  readonly pushTime: string;
  /** 语言偏好 */
  readonly language: 'zh-CN' | 'en';
}

/** 默认偏好设置 */
export const DEFAULT_PREFERENCES: Readonly<UserPreferences> = Object.freeze({
  theme: 'light',
  notificationsEnabled: true,
  pushTime: '08:00',
  language: 'zh-CN',
});

/** 用户画像 */
export interface UserProfile {
  /** Supabase Auth 用户 ID */
  readonly userId: string;
  /** 显示名称 */
  readonly displayName: string;
  /** 头像 URL */
  readonly avatarUrl: string;
  /** 邮箱 */
  readonly email: string;
  /** 偏好设置 */
  readonly preferences: Readonly<UserPreferences>;
  /** 创建时间（ISO 格式） */
  readonly createdAt: string;
  /** 更新时间（ISO 格式） */
  readonly updatedAt: string;
}

/** 使用统计 */
export interface UsageStats {
  /** 累计 AI 解读次数 */
  readonly totalReadings: number;
  /** 今日 AI 解读次数 */
  readonly todayReadings: number;
  /** 每日限制 */
  readonly dailyLimit: number;
  /** 剩余次数 */
  readonly remaining: number;
}

/** 空的默认使用统计 */
export const EMPTY_USAGE_STATS: Readonly<UsageStats> = Object.freeze({
  totalReadings: 0,
  todayReadings: 0,
  dailyLimit: 3,
  remaining: 3,
});
