/**
 * 费率限制器 — 计算和检查每日 AI 解读次数
 * Rate limiter — calculates and checks daily AI reading limits
 */

import { RateLimitTier, RATE_LIMIT_MAP } from '../core/enums';
import type { RateLimitTier as RateLimitTierType } from '../core/enums';

/** 费率限制检查结果 */
export interface RateLimitResult {
  /** 是否允许请求 */
  readonly allowed: boolean;
  /** 剩余次数 */
  readonly remaining: number;
  /** 每日总限制 */
  readonly limit: number;
}

/** 获取指定层级的每日限制次数 */
export function getDailyLimit(tier: RateLimitTierType): number {
  return RATE_LIMIT_MAP[tier] ?? RATE_LIMIT_MAP[RateLimitTier.ANONYMOUS];
}

/** 检查费率限制 */
export function checkRateLimit(tier: RateLimitTierType, usedToday: number): Readonly<RateLimitResult> {
  const limit = getDailyLimit(tier);
  const remaining = Math.max(0, limit - usedToday);

  return Object.freeze({
    allowed: usedToday < limit,
    remaining,
    limit,
  });
}
