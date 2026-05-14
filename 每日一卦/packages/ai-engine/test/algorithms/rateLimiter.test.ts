/**
 * rateLimiter 单元测试
 */

import { getDailyLimit, checkRateLimit } from '../../src/algorithms/rateLimiter';
import { RateLimitTier, RATE_LIMIT_MAP } from '../../src/core/enums';

describe('getDailyLimit', () => {
  it('returns 3 for anonymous users', () => {
    expect(getDailyLimit(RateLimitTier.ANONYMOUS)).toBe(3);
  });

  it('returns 20 for authenticated users', () => {
    expect(getDailyLimit(RateLimitTier.AUTHENTICATED)).toBe(20);
  });

  it('falls back to anonymous limit for unknown tier', () => {
    expect(getDailyLimit('unknown' as never)).toBe(3);
  });
});

describe('RATE_LIMIT_MAP', () => {
  it('is frozen', () => {
    expect(Object.isFrozen(RATE_LIMIT_MAP)).toBe(true);
  });
});

describe('checkRateLimit', () => {
  it('allows when under limit', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 1);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(2);
    expect(result.limit).toBe(3);
  });

  it('blocks when at limit', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 3);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.limit).toBe(3);
  });

  it('blocks when over limit', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 5);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('allows at exact authenticated limit', () => {
    const result = checkRateLimit(RateLimitTier.AUTHENTICATED, 20);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('returns remaining for authenticated user', () => {
    const result = checkRateLimit(RateLimitTier.AUTHENTICATED, 5);
    expect(result.remaining).toBe(15);
    expect(result.limit).toBe(20);
  });

  it('returns frozen result', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 0);
    expect(Object.isFrozen(result)).toBe(true);
  });

  it('handles zero used', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 0);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(3);
  });

  it('remaining never goes negative', () => {
    const result = checkRateLimit(RateLimitTier.ANONYMOUS, 100);
    expect(result.remaining).toBe(0);
  });
});
