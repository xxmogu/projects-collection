/**
 * ThreeCardPlugin 单元测试
 */
import { ThreeCardPlugin } from '../../src/plugins/implementations/ThreeCardPlugin';
import { SpreadType, Orientation, Element } from '../../src/core/enums';
import { TEST_CARD, TEST_CARD_2, TEST_CARD_3 } from '../testData';

describe('ThreeCardPlugin', () => {
  let plugin: ThreeCardPlugin;

  beforeEach(() => {
    plugin = new ThreeCardPlugin();
  });

  it('should have correct spread type', () => {
    expect(plugin.spreadType).toBe(SpreadType.THREE_CARD);
  });

  it('should have three positions', () => {
    expect(plugin.positions).toHaveLength(3);
    expect(plugin.positions[0].name).toBe('过去');
    expect(plugin.positions[1].name).toBe('现在');
    expect(plugin.positions[2].name).toBe('未来');
  });

  describe('interpret', () => {
    it('should include all three cards in summary', () => {
      const result = plugin.interpret([
        { card: TEST_CARD, orientation: Orientation.UPRIGHT, positionName: '过去' },
        { card: TEST_CARD_2, orientation: Orientation.UPRIGHT, positionName: '现在' },
        { card: TEST_CARD_3, orientation: Orientation.REVERSED, positionName: '未来' },
      ]);
      expect(result.spreadName).toBe(SpreadType.THREE_CARD);
      expect(result.summary).toContain('过去「愚者」正位');
      expect(result.summary).toContain('现在「魔术师」正位');
      expect(result.summary).toContain('未来「命运之轮」逆位');
    });

    it('should detect dominant element from three cards', () => {
      // TEST_CARD = AIR, TEST_CARD_2 = AIR, TEST_CARD_3 = FIRE → dominant = AIR (2 vs 1)
      const result = plugin.interpret([
        { card: TEST_CARD, orientation: Orientation.UPRIGHT, positionName: '过去' },
        { card: TEST_CARD_2, orientation: Orientation.UPRIGHT, positionName: '现在' },
        { card: TEST_CARD_3, orientation: Orientation.REVERSED, positionName: '未来' },
      ]);
      expect(result.dominantElement).toBe(Element.AIR);
    });

    it('should return dominant element when all cards same', () => {
      const result = plugin.interpret([
        { card: TEST_CARD_3, orientation: Orientation.UPRIGHT, positionName: '过去' },
        { card: TEST_CARD_3, orientation: Orientation.UPRIGHT, positionName: '现在' },
        { card: TEST_CARD_3, orientation: Orientation.UPRIGHT, positionName: '未来' },
      ]);
      expect(result.dominantElement).toBe(Element.FIRE);
    });
  });
});
