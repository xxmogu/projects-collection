/**
 * DivinationService 单元测试
 *
 * 覆盖所有公共方法：divineByTime, divineByNumbers,
 * divineRandom, divineByDate, interpret, listMethods
 *
 * 注意：测试数据加载完整 64 卦，所有有效卦象组合均可成功起卦。
 */

import { DivinationService } from '../../src/services/DivinationService';
import { InterpretationService } from '../../src/services/InterpretationService';
import { HexagramService } from '../../src/services/HexagramService';
import { createTestHexagramData } from '../testData';
import { DivinationMethodType } from '../../src/core/enums';
import { buildDivinationResult } from '../../src/algorithms/hexagramBuilder';
import type {
  TimeDivinationInput,
  NumberDivinationInput,
  DivinationResult,
} from '../../src/core/types';

describe('DivinationService', () => {
  let service: DivinationService;
  let interpreter: InterpretationService;
  let hexService: HexagramService;

  beforeAll(() => {
    createTestHexagramData();
    interpreter = new InterpretationService();
    hexService = new HexagramService();
  });

  beforeEach(() => {
    service = new DivinationService(interpreter);
  });

  // ---- Helper: create a valid DivinationResult for interpret testing ----
  function makeValidResult(changingPositions: number[] = []): DivinationResult {
    const hex = hexService.getByIndex(1)!;
    return buildDivinationResult({
      hexagram: hex,
      changingPositions,
      method: DivinationMethodType.TIME,
      seedInfo: Object.freeze({ test: true }),
    });
  }

  describe('constructor', () => {
    it('uses default interpreter when none provided', () => {
      const s = new DivinationService();
      expect(s).toBeDefined();
    });

    it('accepts custom interpreter', () => {
      const s = new DivinationService(interpreter);
      expect(s).toBeDefined();
    });
  });

  describe('divineByTime', () => {
    // Verified input for time divination:
    //   solar 2024-01-07 15:00 → lunar 癸卯年冬月廿六 申时
    //   → upper=乾, lower=兑, moving=2, hexagram 10 (履)
    const KNOWN_DRY_INPUT: TimeDivinationInput = {
      year: 2024, month: 1, day: 7, hour: 15,
    };

    it('returns result with TIME method for known-valid input', () => {
      const { result, reading } = service.divineByTime(KNOWN_DRY_INPUT);

      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.originalHexagram).toBeDefined();
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
      expect(reading).toBeDefined();
      expect(reading.judgmentReading).toBeDefined();
    });

    it('seedInfo contains correct time-derived values', () => {
      const { result } = service.divineByTime(KNOWN_DRY_INPUT);
      const seedInfo = result.seedInfo as Record<string, unknown>;

      expect(seedInfo.method).toBe('meihua-time');
      expect(seedInfo.calendar).toBe('lunar');
      expect(seedInfo.solarYear).toBe(2024);
      expect(seedInfo.solarMonth).toBe(1);
      expect(seedInfo.solarDay).toBe(7);
      expect(seedInfo.hour).toBe(15);
      expect(seedInfo.lunarMonth).toBe(11);
      expect(seedInfo.lunarDay).toBe(26);
      expect(seedInfo.yearBranch).toBe('卯');
      expect(seedInfo.hourBranch).toBe('申');
      expect(seedInfo.upperNum).toBe(1);
      expect(seedInfo.lowerNum).toBe(2);
      expect(seedInfo.movingNum).toBe(2);
    });

    it('produces deterministic result for same valid input', () => {
      const { result: r1 } = service.divineByTime(KNOWN_DRY_INPUT);
      const { result: r2 } = service.divineByTime(KNOWN_DRY_INPUT);

      expect(r1.originalHexagram.index).toBe(r2.originalHexagram.index);
      expect(r1.changingLines[0]?.position).toBe(r2.changingLines[0]?.position);
    });

    it('returns exactly one changing line', () => {
      const { result } = service.divineByTime(KNOWN_DRY_INPUT);
      expect(result.changingLines.length).toBe(1);
    });

    it('reading contains all 7 interpretation layers', () => {
      const { reading } = service.divineByTime(KNOWN_DRY_INPUT);

      expect(reading.judgmentReading).toBeDefined();
      expect(reading.imageReading).toBeDefined();
      expect(reading.lineReadings).toBeDefined();
      expect(reading.changingAnalysis).toBeDefined();
      expect(reading.mutualReading).toBeDefined();
      expect(reading.bodyUseAnalysis).toBeDefined();
      expect(reading.comprehensive).toBeDefined();
      expect(reading.advice).toBeDefined();
    });

    it('returns valid result for different time input', () => {
      // With full 64 hexagrams, all trigram pairs are valid
      const altInput: TimeDivinationInput = {
        year: 2024, month: 6, day: 15, hour: 10,
      };
      const { result } = service.divineByTime(altInput);
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });
  });

  describe('divineByNumbers', () => {
    // 先天八卦数: 乾1 兑2 离3 震4 巽5 坎6 艮7 坤8
    // n1=8,n2=8: upperNum=8(坤), lowerNum=8(坤) → "坤:坤" → 坤卦(2)
    // n1=6,n2=4: upperNum=6(坎), lowerNum=4(震) → "震:坎" → 屯卦(3)
    // n1=3,n2=6: upperNum=3(离), lowerNum=6(坎) → "坎:离" → 未济卦(64)

    it('returns valid hexagram for n1=8, n2=8', () => {
      const input: NumberDivinationInput = { n1: 8, n2: 8 };
      const { result } = service.divineByNumbers(input);

      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
      expect(result.changingLines.length).toBe(1);
    });

    it('returns 屯卦 for n1=6, n2=4', () => {
      const input: NumberDivinationInput = { n1: 6, n2: 4 };
      const { result } = service.divineByNumbers(input);

      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBe(3);
      expect(result.originalHexagram.name).toBe('屯');
    });

    it('returns 未济卦 for n1=3, n2=6', () => {
      const input: NumberDivinationInput = { n1: 3, n2: 6 };
      const { result } = service.divineByNumbers(input);

      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBe(64);
      expect(result.originalHexagram.name).toBe('未济');
    });

    it('produces deterministic result for same input', () => {
      const input: NumberDivinationInput = { n1: 8, n2: 8 };
      const { result: r1 } = service.divineByNumbers(input);
      const { result: r2 } = service.divineByNumbers(input);

      expect(r1.originalHexagram.index).toBe(r2.originalHexagram.index);
      expect(r1.changingLines[0]?.position).toBe(r2.changingLines[0]?.position);
    });

    it('accepts three numbers input', () => {
      const input: NumberDivinationInput = { n1: 8, n2: 8, n3: 2 };
      const { result } = service.divineByNumbers(input);

      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('accepts single number input', () => {
      const input: NumberDivinationInput = { n1: 64 };
      const { result } = service.divineByNumbers(input);

      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('returns valid result for arbitrary number input', () => {
      // With full 64 hexagrams, n1=1,n2=2: upperNum=1(乾), lowerNum=2(兑)
      // → "兑:乾" → 夬卦 (index 43)
      const input: NumberDivinationInput = { n1: 1, n2: 2 };
      const { result } = service.divineByNumbers(input);
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.NUMBER);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('includes seedInfo with input numbers', () => {
      const input: NumberDivinationInput = { n1: 8, n2: 8, n3: 2 };
      const { result } = service.divineByNumbers(input);
      const seedInfo = result.seedInfo as Record<string, unknown>;

      expect(seedInfo.n1).toBe(8);
      expect(seedInfo.n2).toBe(8);
      expect(seedInfo.n3).toBe(2);
    });

    it('reading contains all interpretation layers', () => {
      const input: NumberDivinationInput = { n1: 8, n2: 8 };
      const { reading } = service.divineByNumbers(input);

      expect(reading.judgmentReading).toBeDefined();
      expect(reading.comprehensive).toBeDefined();
      expect(reading.advice).toBeDefined();
    });
  });

  describe('divineRandom', () => {
    it('succeeds for any seed with full dataset', () => {
      // With all 64 hexagrams, any binary maps to a valid hexagram
      const { result } = service.divineRandom(0);
      expect(result).toBeDefined();
      expect(result.method).toBe(DivinationMethodType.RANDOM);
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('includes seed in seedInfo', () => {
      // With full 64 hexagrams, any seed maps to a valid hexagram
      const { result } = service.divineRandom(0);
      const seedInfo = result.seedInfo as Record<string, unknown>;
      expect(seedInfo.seed).toBe(0);
    });

    it('includes seed in seedInfo for any seed', () => {
      const { result } = service.divineRandom(42);
      const seedInfo = result.seedInfo as Record<string, unknown>;
      expect(seedInfo.seed).toBe(42);
    });

    it('produces deterministic result with same seed', () => {
      const { result: r1 } = service.divineRandom(42);
      const { result: r2 } = service.divineRandom(42);

      expect(r1.originalHexagram.index).toBe(r2.originalHexagram.index);
      expect(r1.changingLines.length).toBe(r2.changingLines.length);
    });
  });

  describe('divineByDate', () => {
    it('returns result with DATE method type', () => {
      // With full 64 hexagrams, any date maps to a valid hexagram
      const dateStr = '2024-01-01';
      const { result } = service.divineByDate(dateStr);
      expect(result.method).toBe(DivinationMethodType.DATE);
      expect(result.originalHexagram).toBeDefined();
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('returns consistent result for same date', () => {
      const dateStr = '2024-01-01';
      const { result: r1 } = service.divineByDate(dateStr);
      const { result: r2 } = service.divineByDate(dateStr);
      expect(r1.originalHexagram.index).toBe(r2.originalHexagram.index);
    });

    it('seedInfo contains date and Meihua metadata', () => {
      const dateStr = '2024-01-01';
      const { result } = service.divineByDate(dateStr);
      const seedInfo = result.seedInfo as Record<string, unknown>;
      expect(seedInfo.date).toBe(dateStr);
      expect(seedInfo.method).toBe('meihua-time');
      expect(seedInfo.calendar).toBe('lunar');
      expect(seedInfo.lunarText).toBe('二〇二三年冬月二十');
      expect(seedInfo.movingLine).toBe(4);
    });
  });

  describe('interpret', () => {
    it('interprets a valid DivinationResult', () => {
      const result = makeValidResult([1]);
      const reading = service.interpret(result);

      expect(reading).toBeDefined();
      expect(reading.result).toBe(result);
      expect(reading.judgmentReading).toBeDefined();
      expect(reading.comprehensive).toBeDefined();
      expect(reading.advice).toBeDefined();
    });

    it('produces same reading as direct divine method chain', () => {
      const knownInput: TimeDivinationInput = {
        year: 2024, month: 1, day: 7, hour: 15,
      };
      const { result, reading: directReading } =
        service.divineByTime(knownInput);
      const interpretedReading = service.interpret(result);

      expect(interpretedReading.judgmentReading).toBe(
        directReading.judgmentReading
      );
      expect(interpretedReading.lineReadings.length).toBe(
        directReading.lineReadings.length
      );
      expect(interpretedReading.advice).toBe(directReading.advice);
    });

    it('works for static hexagram (no changing lines)', () => {
      const result = makeValidResult([]);
      const reading = service.interpret(result);

      expect(reading.changingAnalysis).toContain('静卦');
      expect(reading.advice).toContain('宜保持现状');
    });
  });

  describe('listMethods', () => {
    it('lists all 4 available methods', () => {
      const methods = service.listMethods();
      expect(methods.length).toBe(4);
    });

    it('includes time method with description', () => {
      const methods = service.listMethods();
      const timeMethod = methods.find((m) => m.name === 'time');
      expect(timeMethod).toBeDefined();
      expect(timeMethod!.description).toContain('梅花易数');
    });

    it('includes number method with description', () => {
      const methods = service.listMethods();
      const numMethod = methods.find((m) => m.name === 'number');
      expect(numMethod).toBeDefined();
      expect(numMethod!.description).toContain('数字');
    });

    it('includes random method', () => {
      const methods = service.listMethods();
      const randMethod = methods.find((m) => m.name === 'random');
      expect(randMethod).toBeDefined();
    });

    it('includes date method', () => {
      const methods = service.listMethods();
      const dateMethod = methods.find((m) => m.name === 'date');
      expect(dateMethod).toBeDefined();
      expect(dateMethod!.description).toContain('每日一卦');
    });

    it('each method has string name and description', () => {
      const methods = service.listMethods();
      for (const method of methods) {
        expect(typeof method.name).toBe('string');
        expect(method.name.length).toBeGreaterThan(0);
        expect(typeof method.description).toBe('string');
        expect(method.description.length).toBeGreaterThan(0);
      }
    });
  });

  describe('methods return valid hexagram indices with known inputs', () => {
    it('divineByTime returns valid hexagram index', () => {
      const { result } = service.divineByTime({
        year: 2024, month: 1, day: 7, hour: 15,
      });
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });

    it('divineByNumbers returns valid hexagram index', () => {
      const { result } = service.divineByNumbers({ n1: 8, n2: 8 });
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
    });
  });
});
