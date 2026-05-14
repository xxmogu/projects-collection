/**
 * baziDataLoader 单元测试
 */
import { initializeBaziData, getBaziData, resetBaziData } from '../../src/core/baziDataLoader';
import { TEST_BAZI_JSON } from '../testData';

describe('baziDataLoader', () => {
  afterEach(() => {
    resetBaziData();
  });

  describe('initializeBaziData', () => {
    it('should initialize bazi data from JSON', () => {
      const data = initializeBaziData(TEST_BAZI_JSON);
      expect(data).toBeDefined();
      expect(data.tiangan).toHaveLength(3);
      expect(data.dizhi).toHaveLength(3);
      expect(data.wuxing).toHaveLength(5);
      expect(data.shishen).toHaveLength(10);
    });

    it('should build O(1) lookup maps', () => {
      const data = initializeBaziData(TEST_BAZI_JSON);
      const jia = data.tianganByName.get('甲');
      expect(jia).toBeDefined();
      expect(jia!.element).toBe('木');
      expect(jia!.yin_yang).toBe('阳');

      const wuxingMu = data.wuxingByName.get('木');
      expect(wuxingMu).toBeDefined();
      expect(wuxingMu!.direction).toBe('东');

      const bing = data.tianganByName.get('丙');
      expect(bing).toBeDefined();
      expect(bing!.element).toBe('火');
    });

    it('should be idempotent', () => {
      const data1 = initializeBaziData(TEST_BAZI_JSON);
      const data2 = initializeBaziData({ ...TEST_BAZI_JSON, description: 'modified' } as Record<string, unknown>);
      expect(data1).toBe(data2); // 返回同一个引用
      expect(data2.description).toBeUndefined; // 未覆盖
    });

    it('should freeze all arrays', () => {
      const data = initializeBaziData(TEST_BAZI_JSON);
      expect(Object.isFrozen(data.tiangan)).toBe(true);
      expect(Object.isFrozen(data.dizhi)).toBe(true);
      expect(Object.isFrozen(data.wuxing)).toBe(true);
      expect(Object.isFrozen(data.shishen)).toBe(true);
      expect(Object.isFrozen(data)).toBe(true);
    });
  });

  describe('getBaziData', () => {
    it('should return initialized data', () => {
      initializeBaziData(TEST_BAZI_JSON);
      const data = getBaziData();
      expect(data.tiangan).toHaveLength(3);
    });

    it('should throw if not initialized', () => {
      expect(() => getBaziData()).toThrow('八字数据未初始化');
    });
  });

  describe('resetBaziData', () => {
    it('should reset data to null', () => {
      initializeBaziData(TEST_BAZI_JSON);
      resetBaziData();
      expect(() => getBaziData()).toThrow('八字数据未初始化');
    });
  });
});
