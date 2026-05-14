/**
 * SingleCardPlugin 单元测试
 */
import { SingleCardPlugin } from '../../src/plugins/implementations/SingleCardPlugin';
import { SpreadType, Orientation } from '../../src/core/enums';
import { TEST_CARD } from '../testData';

describe('SingleCardPlugin', () => {
  let plugin: SingleCardPlugin;

  beforeEach(() => {
    plugin = new SingleCardPlugin();
  });

  it('should have correct spread type', () => {
    expect(plugin.spreadType).toBe(SpreadType.SINGLE);
  });

  it('should have one position', () => {
    expect(plugin.positions).toHaveLength(1);
    expect(plugin.positions[0].name).toBe('核心');
  });

  describe('interpret', () => {
    it('should return spread name and summary', () => {
      const result = plugin.interpret([
        { card: TEST_CARD, orientation: Orientation.UPRIGHT, positionName: '核心' },
      ]);
      expect(result.spreadName).toBe(SpreadType.SINGLE);
      expect(result.summary).toContain('核心指引');
      expect(result.summary).toContain(TEST_CARD.name);
    });

    it('should include dominant element from card', () => {
      const result = plugin.interpret([
        { card: TEST_CARD, orientation: Orientation.UPRIGHT, positionName: '核心' },
      ]);
      expect(result.dominantElement).toBe(TEST_CARD.element);
    });

    it('should handle reversed card', () => {
      const result = plugin.interpret([
        { card: TEST_CARD, orientation: Orientation.REVERSED, positionName: '核心' },
      ]);
      expect(result.summary).toContain('逆位');
    });
  });
});
