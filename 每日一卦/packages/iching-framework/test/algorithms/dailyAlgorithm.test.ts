/**
 * Unit tests for algorithms/dailyAlgorithm.ts
 *
 * Covers the Meihua Yishu daily time divination algorithm.
 */
import {
  DEFAULT_DAILY_HOUR,
  DEFAULT_EPOCH,
  calculateMeihuaTimeNumbers,
  daysBetween,
  determineDailyHexagram,
  determineDateRangeHexagrams,
  getEarthlyBranchNumber,
  getHourBranch,
  moduloOneBased,
  predictNextOccurrence,
  verifyFullCoverage,
} from '../../src/algorithms/dailyAlgorithm';

describe('dailyAlgorithm constants', () => {
  it('keeps the compatibility epoch', () => {
    expect(DEFAULT_EPOCH).toBe('2024-01-01');
  });

  it('uses 8:00 as the stable daily divination hour', () => {
    expect(DEFAULT_DAILY_HOUR).toBe(8);
  });
});

describe('daysBetween', () => {
  it('returns 0 for the same date', () => {
    expect(daysBetween('2024-01-01', '2024-01-01')).toBe(0);
  });

  it('returns 1 for consecutive days', () => {
    expect(daysBetween('2024-01-01', '2024-01-02')).toBe(1);
  });

  it('handles leap years and negative ranges', () => {
    expect(daysBetween('2024-01-01', '2025-01-01')).toBe(366);
    expect(daysBetween('2024-01-02', '2024-01-01')).toBe(-1);
  });
});

describe('small helpers', () => {
  it('maps zero remainders to the modulus', () => {
    expect(moduloOneBased(8, 8)).toBe(8);
    expect(moduloOneBased(9, 8)).toBe(1);
    expect(moduloOneBased(12, 6)).toBe(6);
  });

  it('maps earthly branches to one-based numbers', () => {
    expect(getEarthlyBranchNumber('子')).toBe(1);
    expect(getEarthlyBranchNumber('辰')).toBe(5);
    expect(getEarthlyBranchNumber('亥')).toBe(12);
  });

  it('maps hours to real shichen branches', () => {
    expect(getHourBranch(23)).toEqual({ name: '子', number: 1 });
    expect(getHourBranch(0)).toEqual({ name: '子', number: 1 });
    expect(getHourBranch(8)).toEqual({ name: '辰', number: 5 });
    expect(getHourBranch(15)).toEqual({ name: '申', number: 9 });
  });
});

describe('calculateMeihuaTimeNumbers', () => {
  it('uses lunar month/day and year branch for 2024-01-01 08:00', () => {
    const result = calculateMeihuaTimeNumbers({
      year: 2024,
      month: 1,
      day: 1,
      hour: 8,
    });

    expect(result.lunarYear).toBe(2023);
    expect(result.lunarMonth).toBe(11);
    expect(result.lunarDay).toBe(20);
    expect(result.yearBranch).toBe('卯');
    expect(result.yearBranchNumber).toBe(4);
    expect(result.hourBranch).toBe('辰');
    expect(result.hourBranchNumber).toBe(5);
    expect(result.upperTrigramNumber).toBe(3);
    expect(result.lowerTrigramNumber).toBe(8);
    expect(result.upperTrigramName).toBe('离');
    expect(result.lowerTrigramName).toBe('坤');
    expect(result.movingLine).toBe(4);
    expect(result.hexagramIndex).toBe(35);
  });

  it('computes a true time divination for 2024-01-08 15:00', () => {
    const result = calculateMeihuaTimeNumbers({
      year: 2024,
      month: 1,
      day: 8,
      hour: 15,
    });

    expect(result.lunarMonth).toBe(11);
    expect(result.lunarDay).toBe(27);
    expect(result.hourBranch).toBe('申');
    expect(result.upperTrigramName).toBe('兑');
    expect(result.lowerTrigramName).toBe('离');
    expect(result.movingLine).toBe(3);
    expect(result.hexagramIndex).toBe(49);
  });
});

describe('determineDailyHexagram', () => {
  it('returns 晋卦 for 2024-01-01 using the daily 8:00 rule', () => {
    const result = determineDailyHexagram({ dateStr: '2024-01-01' });

    expect(result.hexagramIndex).toBe(35);
    expect(result.daysSinceEpoch).toBe(0);
    expect(result.date).toBe('2024-01-01');
    expect(result.hour).toBe(8);
    expect(result.calendar).toBe('lunar');
    expect(result.method).toBe('meihua-time');
    expect(result.movingLine).toBe(4);
  });

  it('returns different traditional results for consecutive dates', () => {
    const day1 = determineDailyHexagram({ dateStr: '2024-01-01' });
    const day2 = determineDailyHexagram({ dateStr: '2024-01-02' });

    expect(day1.hexagramIndex).toBe(35);
    expect(day2.hexagramIndex).toBe(34);
    expect(day2.movingLine).toBe(5);
  });

  it('supports overriding the hour for actual time divination', () => {
    const morning = determineDailyHexagram({ dateStr: '2024-01-01', hour: 8 });
    const afternoon = determineDailyHexagram({ dateStr: '2024-01-01', hour: 15 });

    expect(morning.hexagramIndex).toBe(35);
    expect(afternoon.hexagramIndex).not.toBe(morning.hexagramIndex);
    expect(afternoon.hourBranch).toBe('申');
  });

  it('returns values in valid ranges', () => {
    const dates = [
      '2023-01-01',
      '2024-01-01',
      '2025-01-01',
      '2026-06-15',
      '2030-12-31',
      '2010-05-20',
    ];

    for (const date of dates) {
      const result = determineDailyHexagram({ dateStr: date });
      expect(result.hexagramIndex).toBeGreaterThanOrEqual(1);
      expect(result.hexagramIndex).toBeLessThanOrEqual(64);
      expect(result.movingLine).toBeGreaterThanOrEqual(1);
      expect(result.movingLine).toBeLessThanOrEqual(6);
      expect(result.date).toBe(date);
    }
  });

  it('deterministically returns the same result for the same date', () => {
    const a = determineDailyHexagram({ dateStr: '2026-05-10' });
    const b = determineDailyHexagram({ dateStr: '2026-05-10' });
    expect(a).toEqual(b);
  });

  it('throws on invalid date format', () => {
    expect(() => determineDailyHexagram({ dateStr: '2024' })).toThrow(
      'Invalid date format'
    );
    expect(() => determineDailyHexagram({ dateStr: '2024/01/01' })).toThrow(
      'Invalid date format'
    );
  });

  it('throws on impossible dates', () => {
    expect(() => determineDailyHexagram({ dateStr: '2024-13-01' })).toThrow(
      'Invalid date month'
    );
    expect(() => determineDailyHexagram({ dateStr: '2024-02-30' })).toThrow(
      'Invalid date day'
    );
  });
});

describe('determineDateRangeHexagrams', () => {
  it('returns a single result for a single-day range', () => {
    const results = determineDateRangeHexagrams('2024-01-01', '2024-01-01');
    expect(results).toHaveLength(1);
    expect(results[0].hexagramIndex).toBe(35);
  });

  it('returns results for each day in the range inclusive', () => {
    const results = determineDateRangeHexagrams('2024-01-01', '2024-01-03');
    expect(results.map((r) => r.date)).toEqual([
      '2024-01-01',
      '2024-01-02',
      '2024-01-03',
    ]);
    expect(results.map((r) => r.hexagramIndex)).toEqual([35, 34, 61]);
  });

  it('returns empty array when start date is after end date', () => {
    const results = determineDateRangeHexagrams('2024-01-05', '2024-01-01');
    expect(results).toHaveLength(0);
  });
});

describe('verifyFullCoverage', () => {
  it('reports observed coverage without assuming a 64-day cycle', () => {
    const result = verifyFullCoverage('2024-01-01', '2024-01-10');
    expect(result.covered).toBeGreaterThan(0);
    expect(result.covered).toBeLessThanOrEqual(10);
    expect(result.total).toBe(64);
    expect(result.isComplete).toBe(false);
  });
});

describe('predictNextOccurrence', () => {
  it('finds a later date with the same hexagram when available', () => {
    const next = predictNextOccurrence(35, '2024-01-01');
    expect(next).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(next).not.toBe('2024-01-01');
    expect(determineDailyHexagram({ dateStr: next }).hexagramIndex).toBe(35);
  });

  it('returns the input date for invalid hexagram indexes', () => {
    expect(predictNextOccurrence(999, '2024-01-01')).toBe('2024-01-01');
  });
});
