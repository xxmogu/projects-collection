/**
 * validation 单元测试
 */
import { validateTarotCard, validateSpreadConfig } from '../../src/utils/validation';
import { TEST_CARD } from '../testData';
import { ArcanaType, Element } from '../../src/core/enums';

describe('validation', () => {
  describe('validateTarotCard', () => {
    it('should return true for valid card', () => {
      expect(validateTarotCard(TEST_CARD)).toBe(true);
    });

    it('should return false for null', () => {
      expect(validateTarotCard(null)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(validateTarotCard(undefined)).toBe(false);
    });

    it('should return false for non-object', () => {
      expect(validateTarotCard('not a card')).toBe(false);
      expect(validateTarotCard(42)).toBe(false);
    });

    it('should return false when missing required fields', () => {
      expect(validateTarotCard({})).toBe(false);
      expect(validateTarotCard({ index: 0 })).toBe(false);
    });

    it('should return false when keywords is not an array', () => {
      const bad = { ...TEST_CARD, keywords: 'not_array' };
      expect(validateTarotCard(bad)).toBe(false);
    });

    it('should return true for card with minimal valid fields', () => {
      const minimal = {
        index: 0,
        name: 'Test',
        nameEn: 'Test',
        arcanaType: ArcanaType.MAJOR,
        element: Element.AIR,
        uprightMeaning: 'Good',
        reversedMeaning: 'Bad',
        keywords: ['test'],
      };
      expect(validateTarotCard(minimal)).toBe(true);
    });
  });

  describe('validateSpreadConfig', () => {
    it('should not throw when cardCount >= requiredCount', () => {
      expect(() => validateSpreadConfig(10, 5)).not.toThrow();
    });

    it('should not throw when cardCount equals requiredCount', () => {
      expect(() => validateSpreadConfig(5, 5)).not.toThrow();
    });

    it('should throw when cardCount < requiredCount', () => {
      expect(() => validateSpreadConfig(3, 10)).toThrow('牌组不足');
    });
  });
});
