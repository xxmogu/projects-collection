/**
 * SpreadRegistry 单元测试
 */
import { SpreadRegistry } from '../../src/services/SpreadRegistry';
import { SpreadType } from '../../src/core/enums';
import type { ISpreadPlugin } from '../../src/plugins/ISpreadPlugin';

function makeMockPlugin(spreadType: SpreadType): ISpreadPlugin {
  return {
    spreadType,
    positions: [{ name: '测试位', description: '测试描述' }],
    interpret: () => ({
      spreadName: spreadType,
      summary: 'mock summary',
    }),
  };
}

describe('SpreadRegistry', () => {
  let registry: SpreadRegistry;

  beforeEach(() => {
    registry = new SpreadRegistry();
  });

  describe('register', () => {
    it('should register a plugin', () => {
      const plugin = makeMockPlugin(SpreadType.SINGLE);
      registry.register(plugin);
      expect(registry.has(SpreadType.SINGLE)).toBe(true);
      expect(registry.size).toBe(1);
    });

    it('should throw when registering duplicate spread type', () => {
      registry.register(makeMockPlugin(SpreadType.SINGLE));
      expect(() => registry.register(makeMockPlugin(SpreadType.SINGLE)))
        .toThrow('牌阵 "单张牌阵" 已注册');
    });
  });

  describe('getSpread', () => {
    it('should return registered plugin', () => {
      const plugin = makeMockPlugin(SpreadType.THREE_CARD);
      registry.register(plugin);
      expect(registry.getSpread(SpreadType.THREE_CARD)).toBe(plugin);
    });

    it('should return undefined for unregistered type', () => {
      expect(registry.getSpread(SpreadType.HEXAGRAM)).toBeUndefined();
    });
  });

  describe('has', () => {
    it('should return true for registered type', () => {
      registry.register(makeMockPlugin(SpreadType.CELTIC_CROSS));
      expect(registry.has(SpreadType.CELTIC_CROSS)).toBe(true);
    });

    it('should return false for unregistered type', () => {
      expect(registry.has(SpreadType.FIVE_CARD)).toBe(false);
    });
  });

  describe('listSpreads', () => {
    it('should return empty array initially', () => {
      expect(registry.listSpreads()).toEqual([]);
    });

    it('should list all registered spread types', () => {
      registry.register(makeMockPlugin(SpreadType.SINGLE));
      registry.register(makeMockPlugin(SpreadType.THREE_CARD));
      const list = registry.listSpreads();
      expect(list).toHaveLength(2);
      expect(list).toContain(SpreadType.SINGLE);
      expect(list).toContain(SpreadType.THREE_CARD);
    });
  });

  describe('unregister', () => {
    it('should remove and return true for registered type', () => {
      registry.register(makeMockPlugin(SpreadType.SINGLE));
      expect(registry.unregister(SpreadType.SINGLE)).toBe(true);
      expect(registry.has(SpreadType.SINGLE)).toBe(false);
    });

    it('should return false for unregistered type', () => {
      expect(registry.unregister(SpreadType.RELATIONSHIP)).toBe(false);
    });
  });

  describe('clear', () => {
    it('should remove all plugins', () => {
      registry.register(makeMockPlugin(SpreadType.SINGLE));
      registry.register(makeMockPlugin(SpreadType.THREE_CARD));
      registry.clear();
      expect(registry.size).toBe(0);
      expect(registry.listSpreads()).toEqual([]);
    });
  });

  describe('size', () => {
    it('should return 0 for empty registry', () => {
      expect(registry.size).toBe(0);
    });

    it('should return correct count after registrations', () => {
      registry.register(makeMockPlugin(SpreadType.SINGLE));
      registry.register(makeMockPlugin(SpreadType.THREE_CARD));
      registry.register(makeMockPlugin(SpreadType.CELTIC_CROSS));
      expect(registry.size).toBe(3);
    });
  });
});
