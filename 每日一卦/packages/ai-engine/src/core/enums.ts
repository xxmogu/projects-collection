/**
 * AI 分析引擎 — 枚举定义
 * AI analysis engine — enums
 */

/** 费率限制层级 */
export const RateLimitTier = {
  /** 匿名用户：3次/天 */
  ANONYMOUS: 'anonymous',
  /** 已登录用户：20次/天 */
  AUTHENTICATED: 'authenticated',
} as const;

export type RateLimitTier = (typeof RateLimitTier)[keyof typeof RateLimitTier];

/** 每层级每日限制 */
export const RATE_LIMIT_MAP: Readonly<Record<RateLimitTier, number>> = Object.freeze({
  [RateLimitTier.ANONYMOUS]: 3,
  [RateLimitTier.AUTHENTICATED]: 20,
});
