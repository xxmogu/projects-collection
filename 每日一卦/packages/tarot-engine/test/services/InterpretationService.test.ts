/**
 * InterpretationService 单元测试
 */
import { InterpretationService } from '../../src/services/InterpretationService';
import { SpreadType, Element } from '../../src/core/enums';
import { makeTestDrawnCard } from '../helpers';

describe('InterpretationService', () => {
  let service: InterpretationService;

  beforeEach(() => {
    service = new InterpretationService();
  });

  describe('interpret', () => {
    it('should return interpretation with correct spreadName', () => {
      const cards = [makeTestDrawnCard()];
      const result = service.interpret(SpreadType.SINGLE, cards);
      expect(result.spreadName).toBe(SpreadType.SINGLE);
    });

    it('should include all card positions', () => {
      const cards = [
        makeTestDrawnCard({ positionName: '过去' }),
        makeTestDrawnCard({ positionName: '现在', card: { ...makeTestDrawnCard().card, index: 1 } }),
        makeTestDrawnCard({ positionName: '未来', card: { ...makeTestDrawnCard().card, index: 2 } }),
      ];
      const result = service.interpret(SpreadType.THREE_CARD, cards);
      expect(result.positions).toHaveLength(3);
      expect(result.positions[0].name).toBe('过去');
      expect(result.positions[1].name).toBe('现在');
      expect(result.positions[2].name).toBe('未来');
    });

    it('should count arcana types correctly', () => {
      const cards = [
        makeTestDrawnCard(), // MAJOR
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, index: 1 } }), // MAJOR
      ];
      const result = service.interpret(SpreadType.SINGLE, cards);
      expect(result.majorArcanaCount).toBe(2);
      expect(result.uprightCount).toBe(2);
      expect(result.reversedCount).toBe(0);
    });

    it('should detect dominant element', () => {
      const cards = [
        makeTestDrawnCard(), // AIR
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, element: Element.FIRE, index: 1 } }),
        makeTestDrawnCard({ card: { ...makeTestDrawnCard().card, element: Element.FIRE, index: 2 } }),
      ];
      const result = service.interpret(SpreadType.THREE_CARD, cards);
      expect(result.dominantElement).toBe(Element.FIRE);
    });

    it('should return 无 for empty cards', () => {
      const result = service.interpret(SpreadType.SINGLE, []);
      expect(result.dominantElement).toBe('无');
      expect(result.majorArcanaCount).toBe(0);
    });

    it('should generate summary with element name', () => {
      const cards = [makeTestDrawnCard()]; // AIR = 风
      const result = service.interpret(SpreadType.SINGLE, cards);
      expect(result.summary).toContain('风');
      expect(result.summary.length).toBeGreaterThan(0);
    });

    it('should include keywords from cards', () => {
      const cards = [makeTestDrawnCard()];
      const result = service.interpret(SpreadType.SINGLE, cards);
      expect(result.positions[0].keywords).toEqual(['开始']);
    });
  });
});
