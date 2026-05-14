/**
 * DailyService 单元测试
 *
 * 覆盖所有公共方法：getToday, getTodayReading, getByDate,
 * getDateRange, getYesterday, getTomorrow, getLastWeek,
 * clearCache, cacheSize
 *
 * 注意：测试数据加载完整 64 卦，所有日期均可成功映射。
 */

import { DailyService } from '../../src/services/DailyService';
import { InterpretationService } from '../../src/services/InterpretationService';
import { AtomStore } from '../../src/atoms/AtomStore';
import { registerDomainAtoms } from '../../src/atoms/domainAtoms';
import { createTestHexagramData } from '../testData';
import { DivinationMethodType } from '../../src/core/enums';

describe('DailyService', () => {
  let daily: DailyService;
  let interpreter: InterpretationService;

  // Dates known to map through Meihua Yishu daily 8:00 divination.
  const DATE_JIN = '2024-01-01';       // index 35
  const DATE_DAZHUANG = '2024-01-02';  // index 34
  const DATE_ZHONGFU = '2024-01-03';   // index 61
  const DATE_JIJI = '2024-03-04';      // index 63

  beforeAll(() => {
    createTestHexagramData();
    interpreter = new InterpretationService();
  });

  beforeEach(() => {
    AtomStore.resetInstance();
    registerDomainAtoms();
    daily = new DailyService(interpreter);
  });

  afterEach(() => {
    daily.clearCache();
    AtomStore.resetInstance();
  });

  describe('constructor', () => {
    it('uses default interpreter when none provided', () => {
      const service = new DailyService();
      expect(service).toBeDefined();
    });

    it('accepts custom interpreter', () => {
      const service = new DailyService(interpreter);
      expect(service).toBeDefined();
    });

    it('accepts custom AtomStore', () => {
      const store = AtomStore.instance;
      const service = new DailyService(interpreter, store);
      expect(service).toBeDefined();
    });
  });

  describe('getByDate', () => {
    it('returns 晋卦 for 2024-01-01', () => {
      const result = daily.getByDate(DATE_JIN);
      expect(result.originalHexagram.index).toBe(35);
      expect(result.originalHexagram.name).toBe('晋');
    });

    it('returns 大壮卦 for 2024-01-02', () => {
      const result = daily.getByDate(DATE_DAZHUANG);
      expect(result.originalHexagram.index).toBe(34);
      expect(result.originalHexagram.name).toBe('大壮');
    });

    it('returns 中孚卦 for 2024-01-03', () => {
      const result = daily.getByDate(DATE_ZHONGFU);
      expect(result.originalHexagram.index).toBe(61);
      expect(result.originalHexagram.name).toBe('中孚');
    });

    it('returns 既济卦 for 2024-03-04', () => {
      const result = daily.getByDate(DATE_JIJI);
      expect(result.originalHexagram.index).toBe(63);
      expect(result.originalHexagram.name).toBe('既济');
    });

    it('returns 既济卦 for 2024-01-04', () => {
      const result = daily.getByDate('2024-01-04');
      expect(result.originalHexagram.index).toBe(63);
      expect(result.originalHexagram.name).toBe('既济');
    });

    it('returns result with DATE method type', () => {
      const result = daily.getByDate(DATE_JIN);
      expect(result.method).toBe(DivinationMethodType.DATE);
    });

    it('seedInfo contains the date', () => {
      const result = daily.getByDate(DATE_JIN);
      const seedInfo = result.seedInfo as Record<string, unknown>;
      expect(seedInfo.date).toBe(DATE_JIN);
      expect(seedInfo.method).toBe('meihua-time');
      expect(seedInfo.calendar).toBe('lunar');
      expect(seedInfo.movingLine).toBe(4);
    });

    it('returns same hexagram for same date (deterministic)', () => {
      const r1 = daily.getByDate(DATE_JIN);
      const r2 = daily.getByDate(DATE_JIN);
      expect(r1.originalHexagram.index).toBe(r2.originalHexagram.index);
    });

    it('includes timestamp in result', () => {
      const result = daily.getByDate(DATE_JIN);
      expect(typeof result.timestamp).toBe('string');
      expect(result.timestamp.length).toBeGreaterThan(0);
    });

    it('has derived hexagrams (mutual, reversed, opposite)', () => {
      const result = daily.getByDate(DATE_JIN);
      expect(result.mutualHexagram).toBeDefined();
      expect(result.reversedHexagram).toBeDefined();
      expect(result.oppositeHexagram).toBeDefined();
    });
  });

  describe('getToday', () => {
    it('returns DivinationResult for current date', () => {
      // getToday uses current date — with full 64 hexagrams, always succeeds
      const result = daily.getToday();
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.DATE);
    });
  });

  describe('getTodayReading', () => {
    it('returns reading with all layers', () => {
      const reading = daily.getTodayReading();
      expect(reading.judgmentReading).toBeDefined();
      expect(reading.imageReading).toBeDefined();
      expect(reading.lineReadings.length).toBeGreaterThanOrEqual(6);
      expect(reading.comprehensive).toBeDefined();
      expect(reading.advice).toBeDefined();
    });
  });

  describe('getYesterday', () => {
    it('returns result for yesterday', () => {
      const result = daily.getYesterday();
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.DATE);
    });
  });

  describe('getTomorrow', () => {
    it('returns result for tomorrow', () => {
      const result = daily.getTomorrow();
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.DATE);
    });
  });

  describe('getDateRange', () => {
    it('returns results for a known-good date range', () => {
      // All 3 dates map to loaded hexagrams
      const results = daily.getDateRange(DATE_JIN, DATE_ZHONGFU);
      expect(results.length).toBe(3);

      const indices = results.map((r) => r.originalHexagram.index);
      expect(indices).toEqual([35, 34, 61]);
    });

    it('has dates in chronological order', () => {
      const results = daily.getDateRange(DATE_JIN, DATE_ZHONGFU);
      const dates = results.map(
        (r) => (r.seedInfo as Record<string, unknown>).date
      );
      expect(dates).toEqual([DATE_JIN, DATE_DAZHUANG, DATE_ZHONGFU]);
    });

    it('returns single result when start equals end', () => {
      const results = daily.getDateRange(DATE_JIN, DATE_JIN);
      expect(results.length).toBe(1);
      expect(results[0].originalHexagram.index).toBe(35);
    });

    it('returns empty array when start date is after end date', () => {
      const results = daily.getDateRange(DATE_ZHONGFU, DATE_JIN);
      expect(results.length).toBe(0);
    });

    it('returns traditional results across adjacent dates', () => {
      const results = daily.getDateRange('2024-01-03', '2024-01-04');
      expect(results.length).toBe(2);
      expect(results[0].originalHexagram.index).toBe(61);
      expect(results[1].originalHexagram.index).toBe(63);
    });
  });

  describe('getLastWeek', () => {
    it('returns 7 results for the last week', () => {
      // With full 64 hexagrams, all dates in any week are covered
      const results = daily.getLastWeek();
      expect(results.length).toBe(7);
      for (const r of results) {
        expect(r.method).toBe(DivinationMethodType.DATE);
      }
    });
  });

  describe('cache management', () => {
    it('cacheSize starts at 0', () => {
      expect(daily.cacheSize).toBe(0);
    });

    it('cacheSize increases with new date queries', () => {
      daily.getByDate(DATE_JIN);
      expect(daily.cacheSize).toBe(1);

      daily.getByDate(DATE_DAZHUANG);
      expect(daily.cacheSize).toBe(2);
    });

    it('cacheSize does not change when re-querying same date', () => {
      daily.getByDate(DATE_JIN);
      const size1 = daily.cacheSize;

      daily.getByDate(DATE_JIN);
      expect(daily.cacheSize).toBe(size1);
    });

    it('clearCache resets cache to zero', () => {
      daily.getByDate(DATE_JIN);
      daily.getByDate(DATE_DAZHUANG);
      daily.getByDate(DATE_ZHONGFU);
      expect(daily.cacheSize).toBe(3);

      daily.clearCache();
      expect(daily.cacheSize).toBe(0);
    });

    it('after clearing cache, queries still work (re-caches)', () => {
      daily.getByDate(DATE_JIN);
      daily.clearCache();
      expect(daily.cacheSize).toBe(0);

      const result = daily.getByDate(DATE_JIN);
      expect(result).toBeDefined();
      expect(daily.cacheSize).toBe(1);
    });

    it('getDateRange caches results during iteration', () => {
      daily.getDateRange(DATE_JIN, DATE_ZHONGFU);
      expect(daily.cacheSize).toBe(3);
    });
  });

  describe('moving line behavior', () => {
    it('daily Meihua results produce exactly 1 changing line', () => {
      const result = daily.getByDate(DATE_DAZHUANG);
      expect(result.changingLines.length).toBe(1);
    });

    it('2024-01-01 moving line is the fourth line', () => {
      const result = daily.getByDate(DATE_JIN);
      expect(result.changingLines.length).toBe(1);
      expect(result.changingLines[0].position).toBe(4);
    });
  });

  describe('isolation', () => {
    it('resetInstance creates isolated atom stores', () => {
      const daily1 = new DailyService(interpreter);
      daily1.getByDate(DATE_JIN);
      expect(daily1.cacheSize).toBe(1);

      // Reset and create new service
      AtomStore.resetInstance();
      registerDomainAtoms();
      const daily2 = new DailyService(interpreter);
      expect(daily2.cacheSize).toBe(0);
    });
  });
});
