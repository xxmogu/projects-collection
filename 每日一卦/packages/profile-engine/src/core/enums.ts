/**
 * 客户画像引擎 — 枚举定义
 * Profile engine — enums
 */

/** 主题偏好 */
export const ThemePreference = {
  LIGHT: 'light',
  DARK: 'dark',
} as const;

export type ThemePreference = (typeof ThemePreference)[keyof typeof ThemePreference];

/** 语言偏好 */
export const Language = {
  ZH_CN: 'zh-CN',
  EN: 'en',
} as const;

export type Language = (typeof Language)[keyof typeof Language];
