/**
 * drawCards 算法单元测试
 */
import { drawCards, determineOrientation, makeDrawnCard } from '../../src/algorithms/drawCards';
import { Orientation } from '../../src/core/enums';
import { TEST_DECK, TEST_CARD } from '../testData';

describe('drawCards', () => {
  describe('drawCards', () => {
    it('should draw requested number of cards', () => {
      const deck = [...TEST_DECK, ...TEST_DECK]; // 8 cards
      const rng = () => Math.random();
      const { drawn, remaining } = drawCards(deck, 2, false, rng);
      expect(drawn).toHaveLength(2);
      expect(remaining).toHaveLength(6);
    });

    it('should not mutate original deck', () => {
      const deck = [...TEST_DECK];
      const original = [...deck];
      const rng = () => Math.random();
      drawCards(deck, 1, false, rng);
      expect(deck).toEqual(original);
    });

    it('should throw if not enough cards', () => {
      const rng = () => Math.random();
      expect(() => drawCards(TEST_DECK, 10, false, rng)).toThrow('牌组不足');
    });

    it('should assign upright orientation when withOrientation is false', () => {
      const rng = () => Math.random();
      const { drawn } = drawCards(TEST_DECK, 2, false, rng);
      for (const d of drawn) {
        expect(d.orientation).toBe(Orientation.UPRIGHT);
      }
    });

    it('should be deterministic with seeded rng', () => {
      const rng1 = (() => { let s = 42; return () => { s = (s * 1664525 + 1013904223) & 0xFFFFFFFF; return (s >>> 0) / 0xFFFFFFFF; }; })();
      const rng2 = (() => { let s = 42; return () => { s = (s * 1664525 + 1013904223) & 0xFFFFFFFF; return (s >>> 0) / 0xFFFFFFFF; }; })();
      const r1 = drawCards(TEST_DECK, 2, true, rng1);
      const r2 = drawCards(TEST_DECK, 2, true, rng2);
      expect(r1).toEqual(r2);
    });
  });

  describe('determineOrientation', () => {
    it('should return UPRIGHT when withOrientation is false', () => {
      const rng = () => Math.random();
      expect(determineOrientation(false, rng)).toBe(Orientation.UPRIGHT);
    });

    it('should return UPRIGHT when rng < 0.5', () => {
      const rng = () => 0.3;
      expect(determineOrientation(true, rng)).toBe(Orientation.UPRIGHT);
    });

    it('should return REVERSED when rng >= 0.5', () => {
      const rng = () => 0.7;
      expect(determineOrientation(true, rng)).toBe(Orientation.REVERSED);
    });
  });

  describe('makeDrawnCard', () => {
    it('should create DrawnCard with correct fields', () => {
      const card = TEST_CARD;
      const drawn = makeDrawnCard(card, Orientation.UPRIGHT, '测试位');
      expect(drawn.card).toBe(card);
      expect(drawn.orientation).toBe(Orientation.UPRIGHT);
      expect(drawn.positionName).toBe('测试位');
      expect(drawn.meaning).toBe(card.uprightMeaning);
    });

    it('should use reversed meaning for REVERSED orientation', () => {
      const card = TEST_CARD;
      const drawn = makeDrawnCard(card, Orientation.REVERSED, '');
      expect(drawn.meaning).toBe(card.reversedMeaning);
      expect(drawn.display).toContain('↓');
    });

    it('should include ↑ for UPRIGHT in display', () => {
      const drawn = makeDrawnCard(TEST_CARD, Orientation.UPRIGHT, '');
      expect(drawn.display).toContain('↑');
    });
  });
});
