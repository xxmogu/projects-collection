/**
 * CelticCrossPlugin 单元测试
 */
import { CelticCrossPlugin } from '../../src/plugins/implementations/CelticCrossPlugin';
import { SpreadType, Orientation, Element, ArcanaType } from '../../src/core/enums';
import { makeTestDrawnCard } from '../helpers';

function makeCard(index: number, element = Element.AIR, arcana = ArcanaType.MAJOR) {
  return {
    card: { ...makeTestDrawnCard().card, index, name: `Card${index}`, element, arcanaType: arcana },
    orientation: Orientation.UPRIGHT as Orientation,
    positionName: `Pos${index}`,
  };
}

describe('CelticCrossPlugin', () => {
  let plugin: CelticCrossPlugin;

  beforeEach(() => {
    plugin = new CelticCrossPlugin();
  });

  it('should have correct spread type', () => {
    expect(plugin.spreadType).toBe(SpreadType.CELTIC_CROSS);
  });

  it('should have ten positions', () => {
    expect(plugin.positions).toHaveLength(10);
    expect(plugin.positions[0].name).toBe('1.现状核心');
    expect(plugin.positions[9].name).toBe('10.最终结果');
  });

  describe('interpret', () => {
    function makeTenCards(overrides?: Array<Partial<ReturnType<typeof makeCard>>>) {
      return Array.from({ length: 10 }, (_, i) => {
        const base = makeCard(i);
        if (overrides?.[i]) {return { ...base, ...overrides[i] };}
        return base;
      });
    }

    it('should reference core and outcome cards', () => {
      const cards = makeTenCards();
      const result = plugin.interpret(cards);
      expect(result.summary).toContain('凯尔特十字牌阵（10张牌解读）');
      expect(result.summary).toContain('核心问题：Card0（正位）');
      expect(result.summary).toContain('最终结果：Card9（正位）');
    });

    it('should report upright-dominant when >= 70% upright', () => {
      const cards = makeTenCards();
      const result = plugin.interpret(cards);
      expect(result.summary).toContain('整体正位为主');
      expect(result.uprightCount).toBe(10);
      expect(result.reversedCount).toBe(0);
    });

    it('should report reversed-heavy when <= 30% upright', () => {
      const cards = makeTenCards().map((c, i) => ({
        ...c,
        orientation: i < 2 ? Orientation.UPRIGHT : Orientation.REVERSED,
      }));
      const result = plugin.interpret(cards);
      expect(result.summary).toContain('逆位较多');
      expect(result.uprightCount).toBe(2);
      expect(result.reversedCount).toBe(8);
    });

    it('should report balanced when mixed', () => {
      const cards = makeTenCards().map((c, i) => ({
        ...c,
        orientation: i < 5 ? Orientation.UPRIGHT : Orientation.REVERSED,
      }));
      const result = plugin.interpret(cards);
      expect(result.summary).toContain('有转圜余地');
    });

    it('should mention major arcana when >= 3', () => {
      const cards = makeTenCards();
      const result = plugin.interpret(cards);
      expect(result.majorArcanaCount).toBe(10);
      expect(result.summary).toContain('10张大阿卡纳');
    });

    it('should not mention major arcana when < 3', () => {
      const cards = makeTenCards().map(c => ({
        ...c,
        card: { ...c.card, arcanaType: ArcanaType.MINOR },
      }));
      const result = plugin.interpret(cards);
      expect(result.majorArcanaCount).toBe(0);
      expect(result.summary).not.toContain('大阿卡纳');
    });

    it('should detect dominant element', () => {
      const cards = makeTenCards().map((c, i) => ({
        ...c,
        card: { ...c.card, element: i < 7 ? Element.FIRE : Element.WATER },
      }));
      const result = plugin.interpret(cards);
      expect(result.dominantElement).toBe(Element.FIRE);
    });
  });
});
