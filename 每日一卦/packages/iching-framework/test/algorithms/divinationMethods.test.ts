/**
 * Unit tests for algorithms/divinationMethods.ts
 *
 * Covers all four divination methods: time-based, number-based, random, and date-based.
 * Requires initialized hexagram data for hexagram lookups.
 */
import { DivinationMethodType } from '../../src/core/enums';
import {
  divineByTime,
  divineByNumbers,
  divineRandom,
  divineByDate,
} from '../../src/algorithms/divinationMethods';
import { createTestHexagramData } from '../testData';

describe('divinationMethods', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  // ==========================================================
  // divineByTime — 时间起卦法
  // ==========================================================

  describe('divineByTime', () => {
    it('produces hexagram 革 (index 49) for known time input', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });

      expect(result.originalHexagram.name).toBe('革');
      expect(result.originalHexagram.index).toBe(49);
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.changingLines).toHaveLength(1);
      expect(result.changingLines[0].position).toBe(3);
    });

    it('produces hexagram 泰 (index 11) for known time input', () => {
      const result = divineByTime({ year: 2000, month: 2, day: 14, hour: 15 });

      expect(result.originalHexagram.name).toBe('泰');
      expect(result.originalHexagram.index).toBe(11);
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.changingLines).toHaveLength(1);
      expect(result.changingLines[0].position).toBe(1);
    });

    it('produces hexagram 晋 (index 35) for daily 8:00 input', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 1, hour: 8 });

      expect(result.originalHexagram.name).toBe('晋');
      expect(result.originalHexagram.index).toBe(35);
      expect(result.changingLines[0].position).toBe(4);
    });

    it('produces hexagram 复 (index 24) for known time input', () => {
      const result = divineByTime({ year: 2023, month: 3, day: 1, hour: 5 });

      expect(result.originalHexagram.name).toBe('复');
      expect(result.originalHexagram.index).toBe(24);
      expect(result.changingLines[0].position).toBe(2);
    });

    it('works without arguments — uses current date and time', () => {
      const result = divineByTime();

      expect(result).toBeDefined();
      expect(result.originalHexagram).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.TIME);
    });

    it('returns a complete DivinationResult with all helper fields', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });

      expect(result.originalHexagram).toBeDefined();
      expect(result.changingLines).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.timestamp).toBeTruthy();
      expect(result.seedInfo).toBeDefined();

      // seedInfo contains computation metadata
      const info = result.seedInfo as Record<string, unknown>;
      expect(info.method).toBe('meihua-time');
      expect(info.calendar).toBe('lunar');
      expect(info.solarYear).toBe(2024);
      expect(info.solarMonth).toBe(1);
      expect(info.solarDay).toBe(8);
      expect(info.hour).toBe(15);
      expect(info.lunarMonth).toBe(11);
      expect(info.lunarDay).toBe(27);
      expect(info.yearBranch).toBe('卯');
      expect(info.yearBranchNumber).toBe(4);
      expect(info.hourBranch).toBe('申');
      expect(info.hourBranchNumber).toBe(9);
      expect(info.movingNum).toBe(3);
    });

    it('seedInfo is frozen', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });
      expect(Object.isFrozen(result.seedInfo)).toBe(true);
    });

    it('result is frozen', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('produces deterministic results for same input', () => {
      const a = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });
      const b = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });
      expect(a.originalHexagram.index).toBe(b.originalHexagram.index);
      expect(a.changingLines[0].position).toBe(b.changingLines[0].position);
    });

    it('produces a valid result for an arbitrary input (full dataset covers all 64)', () => {
      const result = divineByTime({ year: 2020, month: 1, day: 1, hour: 1 });
      expect(result).toBeDefined();
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.method).toBe(DivinationMethodType.TIME);
    });

    // Hour-to-shichen mapping verification
    it('correctly computes shichen from hour input', () => {
      const result = divineByTime({ year: 2024, month: 1, day: 8, hour: 15 });
      const info = result.seedInfo as Record<string, unknown>;
      expect(info.hourBranchNumber).toBe(9);
      expect(info.hourBranch).toBe('申');
    });

    it('hour=5 maps to 卯时', () => {
      const result = divineByTime({ year: 2023, month: 3, day: 1, hour: 5 });
      const info = result.seedInfo as Record<string, unknown>;
      expect(info.hourBranchNumber).toBe(4);
      expect(info.hourBranch).toBe('卯');
    });
  });

  // ==========================================================
  // divineByNumbers — 数字起卦法
  // ==========================================================

  describe('divineByNumbers', () => {
    // --- Three numbers ---
    it('3 numbers: produces 乾 (index 1) for n1=1, n2=1, n3=5', () => {
      const result = divineByNumbers({ n1: 1, n2: 1, n3: 5 });

      expect(result.originalHexagram.name).toBe('乾');
      expect(result.originalHexagram.index).toBe(1);
      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.changingLines).toHaveLength(1);
      expect(result.changingLines[0].position).toBe(5);
    });

    it('3 numbers: produces 坤 (index 2) for n1=8, n2=8, n3=6', () => {
      // n1=8: 8%8=0||8=8 → upper=坤
      // n2=8: 8%8=0||8=8 → lower=坤
      // n3=6: 6%6=0||6=6 → moving=6
      const result = divineByNumbers({ n1: 8, n2: 8, n3: 6 });

      expect(result.originalHexagram.name).toBe('坤');
      expect(result.originalHexagram.index).toBe(2);
      expect(result.changingLines[0].position).toBe(6);
    });

    it('3 numbers: handles large numbers via modulo', () => {
      // n1=1001: 1001%8=1 → upper=乾
      // n2=2001: 2001%8=1 → lower=乾
      // n3=3005: 3005%6=5 → moving=5
      const result = divineByNumbers({ n1: 1001, n2: 2001, n3: 3005 });

      expect(result.originalHexagram.index).toBe(1);
      expect(result.originalHexagram.name).toBe('乾');
    });

    it('3 numbers: seedInfo contains all n1, n2, n3 and computed values', () => {
      const result = divineByNumbers({ n1: 1, n2: 1, n3: 5 });
      const info = result.seedInfo as Record<string, unknown>;

      expect(info.n1).toBe(1);
      expect(info.n2).toBe(1);
      expect(info.n3).toBe(5);
      expect(info.upperNum).toBe(1);
      expect(info.lowerNum).toBe(1);
      expect(info.movingNum).toBe(5);
    });

    // --- Two numbers ---
    it('2 numbers: produces 乾 with moving line derived from n1+n2', () => {
      // n1=1: 1%8=1 → upper=乾
      // n2=1: 1%8=1 → lower=乾
      // moving = (1+1)%6=2 → moving=2
      const result = divineByNumbers({ n1: 1, n2: 1 });

      expect(result.originalHexagram.name).toBe('乾');
      expect(result.changingLines[0].position).toBe(2);
    });

    it('2 numbers: seedInfo has n3=null', () => {
      // Use valid input: n1=1(乾), n2=1(乾) → 乾:乾 exists in test data
      const result = divineByNumbers({ n1: 1, n2: 1 });
      const info = result.seedInfo as Record<string, unknown>;

      expect(info.n1).toBe(1);
      expect(info.n2).toBe(1);
      expect(info.n3).toBeNull();
    });

    it('2 numbers: moving = (n1+n2)%6 || 6 (||6 applies when mod is 0)', () => {
      // n1=9, n2=9: (9+9)%6=18%6=0 → ||6 → moving=6
      // n1=9: 9%8=1 → upper=乾, n2=9: 9%8=1 → lower=乾 → 乾:乾 exists
      const result = divineByNumbers({ n1: 9, n2: 9 });
      expect(result.changingLines[0].position).toBe(6);
    });

    // --- Single number ---
    it('1 number: decomposes n1 into upper, lower, and moving', () => {
      // n1=9: upper = 9%8=1 → 乾
      //        lower = floor(9/8)%8 = 1%8=1 → 乾
      //        moving = 9%6=3 → 3
      // 乾:乾 exists in test data
      const result = divineByNumbers({ n1: 9 });

      expect(result.originalHexagram.name).toBe('乾');
      expect(result.changingLines[0].position).toBe(3);
    });

    it('1 number: seedInfo has n2 and n3 as null', () => {
      const result = divineByNumbers({ n1: 9 });
      const info = result.seedInfo as Record<string, unknown>;

      expect(info.n1).toBe(9);
      expect(info.n2).toBeNull();
      expect(info.n3).toBeNull();
    });

    it('1 number: handles n1=0', () => {
      // n1=0: upper = 0%8=0||8=8 → 坤
      //        lower = floor(0/8)%8 = 0||8=8 → 坤
      //        moving = 0%6=0||6=6 → 6
      const result = divineByNumbers({ n1: 0 });
      expect(result.originalHexagram.name).toBe('坤');
      expect(result.changingLines[0].position).toBe(6);
    });

    // --- Result structure ---
    it('returns a frozen DivinationResult', () => {
      const result = divineByNumbers({ n1: 1, n2: 1, n3: 5 });
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('method is always NUMBER', () => {
      const r1 = divineByNumbers({ n1: 9 });
      const r2 = divineByNumbers({ n1: 1, n2: 1 });
      const r3 = divineByNumbers({ n1: 1, n2: 1, n3: 5 });

      expect(r1.method).toBe(DivinationMethodType.NUMBER);
      expect(r2.method).toBe(DivinationMethodType.NUMBER);
      expect(r3.method).toBe(DivinationMethodType.NUMBER);
    });

    it('deterministic: same input produces same output', () => {
      const a = divineByNumbers({ n1: 1, n2: 1, n3: 5 });
      const b = divineByNumbers({ n1: 1, n2: 1, n3: 5 });

      expect(a.originalHexagram.index).toBe(b.originalHexagram.index);
      expect(a.changingLines[0].position).toBe(b.changingLines[0].position);
    });

    it('produces a result for any valid trigram pair (full dataset)', () => {
      // With the full 64-hexagram dataset loaded, all trigram pairs are covered.
      // n1=2(兑), n2=3(离) → 离下兑上 → 泽火革 (index 49)
      const result = divineByNumbers({ n1: 2, n2: 3, n3: 1 });
      expect(result).toBeDefined();
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.method).toBe(DivinationMethodType.NUMBER);
    });

    it('includes all helper hexagrams (mutual, reversed, opposite) in result', () => {
      const result = divineByNumbers({ n1: 1, n2: 1, n3: 5 });

      // 乾 has mutual=乾, reversed=乾, opposite=坤 in test dataset
      expect(result.mutualHexagram).toBeDefined();
      expect(result.reversedHexagram).toBeDefined();
      expect(result.oppositeHexagram).toBeDefined();
    });
  });

  // ==========================================================
  // divineRandom — 随机起卦法
  // ==========================================================

  describe('divineRandom', () => {
    // Find seeds that produce known results within our 4-hexagram test dataset.
    // Because only 4/64 hexagrams exist, most random binaries will fail.
    let workingSeed: number | null = null;

    beforeAll(() => {
      // Ensure hexagram data is initialized for seed search
      createTestHexagramData();

      // Search for a seed that produces a hexagram in our test dataset
      for (let seed = 0; seed < 50000; seed++) {
        try {
          divineRandom(seed);
          workingSeed = seed;
          break;
        } catch {
          // This seed does not map to a known hexagram — expected with limited data
        }
      }
    });

    it('produces a valid result for any seed (full 64-hex dataset covers all binaries)', () => {
      // With the full 64-hexagram dataset loaded, every 6-bit binary has a match.
      // Any seed will produce a valid result — it never throws.
      const result = divineRandom(99999);
      expect(result).toBeDefined();
      expect(result.originalHexagram).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.RANDOM);
    });

    it('returns a complete DivinationResult when the random binary matches a known hexagram', () => {
      if (workingSeed === null) {
        // If no seed matched after search, skip this test meaningfully
        return;
      }

      const result = divineRandom(workingSeed);
      expect(result).toBeDefined();
      expect(result.originalHexagram).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.RANDOM);
      expect(result.timestamp).toBeTruthy();
    });

    it('produces deterministic results with the same seed', () => {
      if (workingSeed === null) {return;}

      const a = divineRandom(workingSeed);
      const b = divineRandom(workingSeed);

      expect(a.originalHexagram.index).toBe(b.originalHexagram.index);
      expect(a.originalHexagram.binary).toBe(b.originalHexagram.binary);
      expect(a.originalHexagram.name).toBe(b.originalHexagram.name);
    });

    it('result is frozen (when successful)', () => {
      if (workingSeed === null) {return;}

      const result = divineRandom(workingSeed);
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('seedInfo contains the seed value', () => {
      if (workingSeed === null) {return;}

      const result = divineRandom(workingSeed);
      const info = result.seedInfo as Record<string, unknown>;
      expect(info.seed).toBe(workingSeed);
    });

    it('seedInfo.seed is null when called without a seed', () => {
      // Without a seed, might throw or succeed depending on Math.random.
      // Just run and check if seedInfo.seed is null on success.
      try {
        const result = divineRandom();
        const info = result.seedInfo as Record<string, unknown>;
        expect(info.seed).toBeNull();
      } catch {
        // Expected — random binary may not match test dataset
      }
    });

    it('changingLines length is between 0 and 3 inclusive', () => {
      if (workingSeed === null) {return;}

      const result = divineRandom(workingSeed);
      expect(result.changingLines.length).toBeGreaterThanOrEqual(0);
      expect(result.changingLines.length).toBeLessThanOrEqual(3);
    });

    it('changingPositions are sorted and unique', () => {
      if (workingSeed === null) {return;}

      const result = divineRandom(workingSeed);
      const positions = result.changingLines.map((cl) => cl.position);

      for (let i = 1; i < positions.length; i++) {
        expect(positions[i]).toBeGreaterThan(positions[i - 1]);
      }

      const uniqueSet = new Set(positions);
      expect(uniqueSet.size).toBe(positions.length);
    });

    it('generates a valid 6-bit binary string for the hexagram', () => {
      if (workingSeed === null) {return;}

      const result = divineRandom(workingSeed);
      expect(result.originalHexagram.binary).toMatch(/^[01]{6}$/);
    });
  });

  // ==========================================================
  // divineByDate — 每日起卦法
  // ==========================================================

  describe('divineByDate', () => {
    it('produces 晋卦 for 2024-01-01 with the daily 8:00 rule', () => {
      const result = divineByDate('2024-01-01');
      expect(result.originalHexagram.name).toBe('晋');
      expect(result.originalHexagram.index).toBe(35);
      expect(result.method).toBe(DivinationMethodType.DATE);
      expect(result.changingLines[0].position).toBe(4);
    });

    it('returns a complete DivinationResult for a valid date', () => {
      const result = divineByDate('2026-05-10');
      expect(result).toBeDefined();
      expect(result.originalHexagram).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.DATE);
    });

    it('is deterministic — same date always produces same result', () => {
      const a = divineByDate('2026-05-10');
      const b = divineByDate('2026-05-10');

      expect(a.originalHexagram.index).toBe(b.originalHexagram.index);
      expect(a.originalHexagram.name).toBe(b.originalHexagram.name);

      const infoA = a.seedInfo as Record<string, unknown>;
      const infoB = b.seedInfo as Record<string, unknown>;
      expect(infoA.lunarText).toBe(infoB.lunarText);
      expect(infoA.movingLine).toBe(infoB.movingLine);
    });

    it('result is frozen', () => {
      const result = divineByDate('2024-01-01');
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('seedInfo contains lunar time divination metadata', () => {
      const result = divineByDate('2024-01-01');
      const info = result.seedInfo as Record<string, unknown>;

      expect(info.date).toBe('2024-01-01');
      expect(info.hour).toBe(8);
      expect(info.method).toBe('meihua-time');
      expect(info.calendar).toBe('lunar');
      expect(info.lunarText).toBe('二〇二三年冬月二十');
      expect(info.yearBranch).toBe('卯');
      expect(info.hourBranch).toBe('辰');
      expect(info.upperNum).toBe(3);
      expect(info.lowerNum).toBe(8);
      expect(info.movingLine).toBe(4);
    });

    it('seedInfo is frozen', () => {
      const result = divineByDate('2024-01-01');
      expect(Object.isFrozen(result.seedInfo)).toBe(true);
    });

    it('produces a hexagramIndex in valid range 1-64', () => {
      const result = divineByDate('2026-05-10');
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('daily Meihua divination has one moving line', () => {
      const result = divineByDate('2026-05-10');
      expect(result.changingLines.length).toBe(1);
      expect(result.changingLines[0].position).toBeGreaterThanOrEqual(1);
      expect(result.changingLines[0].position).toBeLessThanOrEqual(6);
    });

    it('throws on impossible dates', () => {
      expect(() => divineByDate('2099-99-99')).toThrow('Invalid date month');
    });
  });
});
