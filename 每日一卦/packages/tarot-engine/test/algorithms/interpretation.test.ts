/**
 * interpretation 算法单元测试
 */
import { getDominantElement, countArcanaTypes, generateSummary } from '../../src/algorithms/interpretation';
import { Element, Orientation } from '../../src/core/enums';
import { makeTestDrawnCard } from '../helpers';

describe('interpretation', () => {
  describe('getDominantElement', () => {
    it('should return most frequent element', () => {
      const cards = [
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, element: Element.FIRE } }),
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, element: Element.FIRE, index: 1 } }),
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, element: Element.WATER, index: 2 } }),
      ];
      expect(getDominantElement(cards)).toBe(Element.FIRE);
    });

    it('should return 无 for empty cards', () => {
      expect(getDominantElement([])).toBe('无');
    });
  });

  describe('countArcanaTypes', () => {
    it('should count major and minor arcana', () => {
      const cards = [
        makeTestDrawnCard(), // MAJOR
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, index: 1 } }), // MAJOR
      ];
      const counts = countArcanaTypes(cards);
      expect(counts.major).toBe(2);
      expect(counts.minor).toBe(0);
    });

    it('should count upright and reversed', () => {
      const cards = [
        makeTestDrawnCard({ orientation: Orientation.UPRIGHT }),
        makeTestDrawnCard({ orientation: Orientation.REVERSED, card: { ...makeTestDrawnCard().card, index: 1 } }),
        makeTestDrawnCard({ orientation: Orientation.UPRIGHT, card: { ...makeTestDrawnCard().card, index: 2 } }),
      ];
      const counts = countArcanaTypes(cards);
      expect(counts.upright).toBe(2);
      expect(counts.reversed).toBe(1);
    });
  });

  describe('generateSummary', () => {
    it('should generate summary from cards', () => {
      const cards = [
        makeTestDrawnCard({ orientation: Orientation.UPRIGHT }),
        makeTestDrawnCard({ orientation: Orientation.UPRIGHT, card: { ...makeTestDrawnCard().card, index: 1 } }),
        makeTestDrawnCard({ orientation: Orientation.UPRIGHT, card: { ...makeTestDrawnCard().card, index: 2 } }),
      ];
      const summary = generateSummary(cards, '风');
      expect(summary).toContain('风');
      expect(summary.length).toBeGreaterThan(0);
    });

    it('should detect key cards', () => {
      const foolCard = makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, index: 0 } });
      const summary = generateSummary([foolCard], '风');
      expect(summary).toContain('新的开始');
    });

    it('should detect Death card (index 13)', () => {
      const cards = [makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, index: 13 } })];
      const summary = generateSummary(cards, '风');
      expect(summary).toContain('转变');
    });
  });
});
