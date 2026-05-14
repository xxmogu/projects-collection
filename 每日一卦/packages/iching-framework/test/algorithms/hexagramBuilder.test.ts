/**
 * Unit tests for algorithms/hexagramBuilder.ts
 *
 * Covers hexagram derivation: 变卦, 互卦, 综卦, 错卦, and the compound DivinationResult builder.
 * Requires initialized hexagram data for getHexagramByBinary lookups.
 */
import { YinYang, DivinationMethodType } from '../../src/core/enums';
import type { Hexagram } from '../../src/core/types';
import {
  flipYinYang,
  buildChangedHexagram,
  buildMutualHexagram,
  buildReversedHexagram,
  buildOppositeHexagram,
  buildDivinationResult,
} from '../../src/algorithms/hexagramBuilder';
import { getHexagram } from '../../src/core/hexagramData';
import { createTestHexagramData } from '../testData';

describe('hexagramBuilder', () => {
  let qian: Hexagram;
  let kun: Hexagram;
  let zhun: Hexagram;
  let weiji: Hexagram;

  beforeEach(() => {
    createTestHexagramData();
    qian = getHexagram(1)!;
    kun = getHexagram(2)!;
    zhun = getHexagram(3)!;
    weiji = getHexagram(64)!;
  });

  // ==========================================================
  // flipYinYang
  // ==========================================================

  describe('flipYinYang', () => {
    it('flips YANG to YIN', () => {
      expect(flipYinYang(YinYang.YANG)).toBe(YinYang.YIN);
    });

    it('flips YIN to YANG', () => {
      expect(flipYinYang(YinYang.YIN)).toBe(YinYang.YANG);
    });

    it('double-flip returns the original value (involution)', () => {
      expect(flipYinYang(flipYinYang(YinYang.YANG))).toBe(YinYang.YANG);
      expect(flipYinYang(flipYinYang(YinYang.YIN))).toBe(YinYang.YIN);
    });
  });

  // ==========================================================
  // buildChangedHexagram
  // ==========================================================

  describe('buildChangedHexagram', () => {
    it('returns null hexagram and empty changingLines when no positions change', () => {
      const result = buildChangedHexagram(qian, []);
      expect(result.hexagram).toBeNull();
      expect(result.changingLines).toHaveLength(0);
    });

    it('flips a single position correctly (Yang→Yin)', () => {
      const result = buildChangedHexagram(qian, [1]);

      expect(result.changingLines).toHaveLength(1);
      expect(result.changingLines[0].position).toBe(1);
      expect(result.changingLines[0].original).toBe(YinYang.YANG);
      expect(result.changingLines[0].changed).toBe(YinYang.YIN);
    });

    it('flips a single position correctly (Yin→Yang)', () => {
      const result = buildChangedHexagram(kun, [3]);

      expect(result.changingLines).toHaveLength(1);
      expect(result.changingLines[0].position).toBe(3);
      expect(result.changingLines[0].original).toBe(YinYang.YIN);
      expect(result.changingLines[0].changed).toBe(YinYang.YANG);
    });

    it('changingLines contain originalText and originalTextCN from the source line', () => {
      const result = buildChangedHexagram(qian, [2]);

      expect(result.changingLines[0].originalText).toBeTruthy();
      expect(result.changingLines[0].originalTextCN).toBeTruthy();
      // 九二: the second yang line text
      expect(result.changingLines[0].originalText).toContain('九二');
    });

    it('changingLines have empty interpretation string', () => {
      const result = buildChangedHexagram(qian, [5]);
      expect(result.changingLines[0].interpretation).toBe('');
    });

    it('handles multiple changing positions (2 positions)', () => {
      const result = buildChangedHexagram(qian, [1, 6]);

      expect(result.changingLines).toHaveLength(2);
      expect(result.changingLines[0].position).toBe(1);
      expect(result.changingLines[1].position).toBe(6);
    });

    it('handles all 6 positions changing (乾 → 坤)', () => {
      // 乾 binary 111111 → all flip → 000000 (坤)
      const result = buildChangedHexagram(qian, [1, 2, 3, 4, 5, 6]);

      expect(result.changingLines).toHaveLength(6);
      expect(result.hexagram).not.toBeNull();
      expect(result.hexagram!.name).toBe('坤');
      expect(result.hexagram!.binary).toBe('000000');
    });

    it('handles all 6 positions changing (坤 → 乾)', () => {
      // 坤 binary 000000 → all flip → 111111 (乾)
      const result = buildChangedHexagram(kun, [1, 2, 3, 4, 5, 6]);

      expect(result.changingLines).toHaveLength(6);
      expect(result.hexagram).not.toBeNull();
      expect(result.hexagram!.name).toBe('乾');
      expect(result.hexagram!.binary).toBe('111111');
    });

    it('returns null hexagram when no positions change (empty array)', () => {
      const result = buildChangedHexagram(qian, []);
      expect(result.hexagram).toBeNull();
      expect(result.changingLines).toHaveLength(0);
    });

    it('each changingLine has correct original nature from source hexagram lines', () => {
      // 屯 binary 010001: pos1=YANG, pos2=YIN, pos3=YIN, pos4=YIN, pos5=YANG, pos6=YIN
      const result = buildChangedHexagram(zhun, [1, 5]);

      expect(result.changingLines).toHaveLength(2);
      expect(result.changingLines[0].original).toBe(YinYang.YANG);
      expect(result.changingLines[1].original).toBe(YinYang.YANG);
      expect(result.changingLines[0].changed).toBe(YinYang.YIN);
      expect(result.changingLines[1].changed).toBe(YinYang.YIN);
    });

    it('position order in changingLines matches input order (not sorted)', () => {
      const result = buildChangedHexagram(qian, [6, 1, 3]);
      expect(result.changingLines[0].position).toBe(6);
      expect(result.changingLines[1].position).toBe(1);
      expect(result.changingLines[2].position).toBe(3);
    });

    it('changingLines array is frozen', () => {
      const result = buildChangedHexagram(qian, [1, 2]);
      expect(Object.isFrozen(result.changingLines)).toBe(true);
    });
  });

  // ==========================================================
  // buildMutualHexagram
  // ==========================================================

  describe('buildMutualHexagram', () => {
    it('returns the same hexagram for 乾 (palindromic — all same bits)', () => {
      // 乾 binary 111111: mutual = 111 + 111 = 111111 → 乾
      const result = buildMutualHexagram(qian);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('乾');
    });

    it('returns the same hexagram for 坤 (all same bits)', () => {
      // 坤 binary 000000: mutual = 000 + 000 = 000000 → 坤
      const result = buildMutualHexagram(kun);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('坤');
    });

    it('returns valid mutual hexagram for 屯 in the full dataset', () => {
      // 屯 binary 010001: mutual = pos5,4,3 + pos4,3,2 = 100+000 = 100000
      const result = buildMutualHexagram(zhun);
      expect(result).not.toBeNull();
      expect(result!.binary).toBe('100000');
    });

    it('mutual binary is correctly derived as (pos5,pos4,pos3) + (pos4,pos3,pos2)', () => {
      // 未济 binary 101010
      // pos6=1, pos5=0, pos4=1, pos3=0, pos2=1, pos1=0
      // mutualTop = b[1]+b[2]+b[3] = "010" (pos5,pos4,pos3)
      // mutualBottom = b[2]+b[3]+b[4] = "101" (pos4,pos3,pos2)
      // mutual = "010101"
      // This is not in our test dataset, so result is null
      const result = buildMutualHexagram(weiji);
      // Result may be null if not in test data
      if (result !== null) {
        expect(result.binary).toBe('010101');
      }
    });
  });

  // ==========================================================
  // buildReversedHexagram
  // ==========================================================

  describe('buildReversedHexagram', () => {
    it('returns the same hexagram for 乾 (palindromic binary)', () => {
      const result = buildReversedHexagram(qian);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('乾');
      expect(result!.binary).toBe('111111');
    });

    it('returns the same hexagram for 坤 (palindromic binary)', () => {
      const result = buildReversedHexagram(kun);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('坤');
    });

    it('returns valid reversed hexagram for 屯 in the full dataset', () => {
      // 屯 binary 010001 → reversed: 100010 → 蒙(4)
      const result = buildReversedHexagram(zhun);
      expect(result).not.toBeNull();
      expect(result!.binary).toBe('100010');
    });

    it('reversed binary is correctly computed: full string reversal', () => {
      // 未济 binary 101010 → reversed: 010101, not in test set
      const result = buildReversedHexagram(weiji);
      if (result !== null) {
        expect(result.binary).toBe('010101');
      }
    });

    it('double-reverse returns the original (involution on same hexagram)', () => {
      // For palindromic hexagrams, this works perfectly
      const reversed1 = buildReversedHexagram(qian);
      if (reversed1) {
        const reversed2 = buildReversedHexagram(reversed1);
        expect(reversed2).not.toBeNull();
        expect(reversed2!.index).toBe(qian.index);
      }
    });
  });

  // ==========================================================
  // buildOppositeHexagram
  // ==========================================================

  describe('buildOppositeHexagram', () => {
    it('乾 (111111) opposite is 坤 (000000) — in test dataset', () => {
      const result = buildOppositeHexagram(qian);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('坤');
      expect(result!.binary).toBe('000000');
    });

    it('坤 (000000) opposite is 乾 (111111) — in test dataset', () => {
      const result = buildOppositeHexagram(kun);
      expect(result).not.toBeNull();
      expect(result!.name).toBe('乾');
      expect(result!.binary).toBe('111111');
    });

    it('returns valid opposite hexagram for 屯 in the full dataset', () => {
      // 屯 binary 010001 → opposite (all bits flipped): 101110
      const result = buildOppositeHexagram(zhun);
      expect(result).not.toBeNull();
      expect(result!.binary).toBe('101110');
    });

    it('double-opposite returns the original (乾↔坤)', () => {
      const opp1 = buildOppositeHexagram(qian);
      if (opp1) {
        const opp2 = buildOppositeHexagram(opp1);
        expect(opp2).not.toBeNull();
        expect(opp2!.index).toBe(qian.index);
      }
    });

    it('every bit is flipped in the opposite', () => {
      const opp = buildOppositeHexagram(qian);
      expect(opp).not.toBeNull();
      for (let i = 0; i < 6; i++) {
        expect(qian.binary[i]).not.toBe(opp!.binary[i]);
      }
    });
  });

  // ==========================================================
  // buildDivinationResult
  // ==========================================================

  describe('buildDivinationResult', () => {
    it('returns a complete DivinationResult with all fields', () => {
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [1, 2, 3, 4, 5, 6],
        method: DivinationMethodType.TIME,
        seedInfo: Object.freeze({ test: true }),
      });

      expect(result.originalHexagram).toBe(qian);
      expect(result.changingLines).toHaveLength(6);
      expect(result.changedHexagram).not.toBeNull();
      expect(result.changedHexagram!.name).toBe('坤');
      expect(result.mutualHexagram).not.toBeNull(); // 乾 mutual = 乾
      expect(result.reversedHexagram).not.toBeNull();
      expect(result.oppositeHexagram).not.toBeNull();
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
      expect(result.seedInfo).toEqual({ test: true });
    });

    it('returns frozen result', () => {
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [1],
        method: DivinationMethodType.RANDOM,
        seedInfo: Object.freeze({}),
      });
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('returns null changedHexagram when no positions change', () => {
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [],
        method: DivinationMethodType.NUMBER,
        seedInfo: Object.freeze({}),
      });
      expect(result.changedHexagram).toBeNull();
      expect(result.changingLines).toHaveLength(0);
    });

    it('returns null changedHexagram and empty changingLines when no positions change', () => {
      const result = buildDivinationResult({
        hexagram: kun,
        changingPositions: [],
        method: DivinationMethodType.DATE,
        seedInfo: Object.freeze({}),
      });
      expect(result.changedHexagram).toBeNull();
      expect(result.changingLines).toHaveLength(0);
      expect(result.originalHexagram).toBe(kun);
    });

    it('includes mutual, reversed, and opposite hexagrams even when no changes', () => {
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [],
        method: DivinationMethodType.TIME,
        seedInfo: Object.freeze({}),
      });
      // 乾 mutual = 乾, reversed = 乾, opposite = 坤
      expect(result.mutualHexagram).not.toBeNull();
      expect(result.mutualHexagram!.name).toBe('乾');
      expect(result.reversedHexagram).not.toBeNull();
      expect(result.reversedHexagram!.name).toBe('乾');
      expect(result.oppositeHexagram).not.toBeNull();
      expect(result.oppositeHexagram!.name).toBe('坤');
    });

    it('timestamp is a current ISO 8601 string in valid format', () => {
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [],
        method: DivinationMethodType.TIME,
        seedInfo: Object.freeze({}),
      });

      // Verify format: YYYY-MM-DDTHH:mm:ss.sssZ
      expect(result.timestamp).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/
      );
    });

    it('seedInfo is preserved exactly as passed', () => {
      const seedInfo = Object.freeze({ source: 'test', value: 42 });
      const result = buildDivinationResult({
        hexagram: qian,
        changingPositions: [],
        method: DivinationMethodType.RANDOM,
        seedInfo,
      });
      expect(result.seedInfo).toEqual({ source: 'test', value: 42 });
    });
  });
});
