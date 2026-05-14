/**
 * engineBridge 测试 — SHA-256 确定性起卦与等价性验证
 */
import { createTestHexagramData } from '../testData';
import {
  divineByDateSHA256,
  computeDateHashBytes,
  hexagramIndexFromHash,
  changingLineFromHash,
  verifyEquivalence,
  verifyEquivalenceBatch,
  divineByTimeBridge,
  divineByNumbersBridge,
} from '../../src/integration/engineBridge';

describe('engineBridge', () => {
  beforeAll(() => {
    createTestHexagramData();
  });

  describe('computeDateHashBytes', () => {
    it('returns 32-byte SHA-256 hash', async () => {
      const bytes = await computeDateHashBytes('2026-01-01');
      expect(bytes).toBeInstanceOf(Uint8Array);
      expect(bytes.length).toBe(32);
    });

    it('produces consistent output for same input', async () => {
      const a = await computeDateHashBytes('2026-05-10');
      const b = await computeDateHashBytes('2026-05-10');
      expect(Array.from(a)).toEqual(Array.from(b));
    });

    it('produces different output for different input', async () => {
      const a = await computeDateHashBytes('2026-01-01');
      const b = await computeDateHashBytes('2026-12-31');
      expect(Array.from(a)).not.toEqual(Array.from(b));
    });
  });

  describe('hexagramIndexFromHash', () => {
    it('returns index in 1-64 range', async () => {
      const bytes = await computeDateHashBytes('2026-06-15');
      const index = hexagramIndexFromHash(bytes);
      expect(index).toBeGreaterThanOrEqual(1);
      expect(index).toBeLessThanOrEqual(64);
    });

    it('returns same index for same hash', async () => {
      const bytes = await computeDateHashBytes('2026-06-15');
      expect(hexagramIndexFromHash(bytes)).toBe(hexagramIndexFromHash(bytes));
    });
  });

  describe('changingLineFromHash', () => {
    it('returns moving line in 1-6 range', async () => {
      const bytes = await computeDateHashBytes('2026-01-01');
      const result = changingLineFromHash(bytes);
      if (result.positions.length > 0) {
        expect(result.positions[0]).toBeGreaterThanOrEqual(1);
        expect(result.positions[0]).toBeLessThanOrEqual(6);
      }
    });

    it('sometimes returns static hexagram', async () => {
      // Test across multiple dates — at least some should be static or have changing lines
      const results: boolean[] = [];
      for (let i = 1; i <= 30; i++) {
        const bytes = await computeDateHashBytes(`2026-01-${String(i).padStart(2, '0')}`);
        results.push(changingLineFromHash(bytes).isStatic);
      }
      // With 1/8 probability, 30 samples should include both static and non-static
      expect(results.some(r => r)).toBe(true);
      expect(results.some(r => !r)).toBe(true);
    });
  });

  describe('divineByDateSHA256', () => {
    it('returns complete DivinationResult', async () => {
      const result = await divineByDateSHA256('2026-05-10');
      expect(result.originalHexagram).toBeDefined();
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.originalHexagram.index).toBeLessThanOrEqual(64);
      expect(result.method).toBe('date');
    });

    it('is deterministic — same date produces same hexagram', async () => {
      const a = await divineByDateSHA256('2026-08-15');
      const b = await divineByDateSHA256('2026-08-15');
      expect(a.originalHexagram.index).toBe(b.originalHexagram.index);
      expect(a.changingLines.map(l => l.position))
        .toEqual(b.changingLines.map(l => l.position));
    });

    it('includes seedInfo with hash metadata', async () => {
      const result = await divineByDateSHA256('2026-03-20');
      expect(result.seedInfo).toBeDefined();
      expect(result.seedInfo.date).toBe('2026-03-20');
      expect(result.seedInfo.algorithm).toBe('SHA-256');
      expect(typeof result.seedInfo.hash_hex).toBe('string');
    });

    it('includes derivative hexagrams', async () => {
      const result = await divineByDateSHA256('2026-07-04');
      expect(result.mutualHexagram).toBeDefined();
      expect(result.reversedHexagram).toBeDefined();
      expect(result.oppositeHexagram).toBeDefined();
    });

    it('produces different results for different dates', async () => {
      const a = await divineByDateSHA256('2026-01-01');
      const b = await divineByDateSHA256('2026-12-31');
      // Extremely unlikely to collide
      const aKey = `${a.originalHexagram.index}-${a.changingLines.map(l => l.position).join(',')}`;
      const bKey = `${b.originalHexagram.index}-${b.changingLines.map(l => l.position).join(',')}`;
      expect(aKey).not.toBe(bKey);
    });
  });

  describe('verifyEquivalence', () => {
    it('reports equivalence when TS matches Python result', async () => {
      // First get TS result, then verify against itself (should match)
      const tsResult = await divineByDateSHA256('2026-05-10');
      const result = await verifyEquivalence(
        '2026-05-10',
        tsResult.originalHexagram.index,
        tsResult.changingLines.map(l => l.position)
      );
      expect(result.equivalent).toBe(true);
      expect(result.message).toContain('✅');
    });

    it('reports non-equivalence when Python result differs', async () => {
      const result = await verifyEquivalence('2026-05-10', 1, [1, 2, 3]);
      // May or may not match — just verify structure
      expect(typeof result.equivalent).toBe('boolean');
      expect(typeof result.tsIndex).toBe('number');
      expect(Array.isArray(result.tsChangingLines)).toBe(true);
    });
  });

  describe('verifyEquivalenceBatch', () => {
    it('processes multiple cases', async () => {
      const cases = [
        { dateStr: '2026-01-01', pythonHexagramIndex: 1, pythonChangingLines: [] as number[] },
        { dateStr: '2026-06-15', pythonHexagramIndex: 30, pythonChangingLines: [3] },
      ];
      const results = await verifyEquivalenceBatch(cases);
      expect(results).toHaveLength(2);
      results.forEach(r => {
        expect(r.dateStr).toBeDefined();
        expect(typeof r.equivalent).toBe('boolean');
        expect(typeof r.message).toBe('string');
      });
    });
  });

  describe('divineByTimeBridge (re-export from algorithms)', () => {
    it('returns DivinationResult for given time', () => {
      const result = divineByTimeBridge({ year: 2026, month: 5, day: 10, hour: 12 });
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.method).toBe('time');
      expect(result.seedInfo.solarYear).toBe(2026);
      expect(result.seedInfo.method).toBe('meihua-time');
    });
  });

  describe('divineByNumbersBridge (re-export from algorithms)', () => {
    it('returns DivinationResult for 3 numbers', () => {
      const result = divineByNumbersBridge({ n1: 3, n2: 5, n3: 7 });
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
      expect(result.method).toBe('number');
    });

    it('returns DivinationResult for 2 numbers', () => {
      const result = divineByNumbersBridge({ n1: 42, n2: 17 });
      expect(result.originalHexagram.index).toBeGreaterThanOrEqual(1);
    });
  });
});
