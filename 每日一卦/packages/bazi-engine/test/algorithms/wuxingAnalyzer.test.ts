/**
 * wuxingAnalyzer 单元测试
 */
import { countWuxing, analyzeWuxing } from '../../src/algorithms/wuxingAnalyzer';
import type { Pillar } from '../../src/core/types';
import { WuxingElement, YinYang } from '../../src/core/enums';

/** 构造最小 Pillar 测试数据 */
function makePillar(gan: string, zhi: string, hiddenStems: ReadonlyArray<readonly [string, number]> = []): Pillar {
  const ganWuxingMap: Record<string, string> = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
  };
  const zhiWuxingMap: Record<string, string> = {
    '子': '水', '丑': '土', '寅': '木', '卯': '木',
    '辰': '土', '巳': '火', '午': '火', '未': '土',
    '申': '金', '酉': '金', '戌': '土', '亥': '水',
  };
  return {
    gan,
    zhi,
    ganWuxing: (ganWuxingMap[gan] ?? '土') as WuxingElement,
    zhiWuxing: (zhiWuxingMap[zhi] ?? '土') as WuxingElement,
    nayin: '土' as WuxingElement,
    hiddenStems,
    ganzhi: `${gan}${zhi}`,
    ganYinyang: '阳' as YinYang,
    zhiYinyang: '阳' as YinYang,
  };
}

describe('wuxingAnalyzer', () => {
  describe('countWuxing', () => {
    it('should count five elements in pillars', () => {
      const pillars: readonly Pillar[] = [
        makePillar('甲', '寅'), // 木+木
        makePillar('丙', '巳'), // 火+火（巳属火）
      ];
      const count = countWuxing(pillars);
      expect(count['木']).toBe(2);
      expect(count['火']).toBe(2);
      expect(count['土']).toBe(0);
    });

    it('should weight hidden stems by weight/10', () => {
      const pillars: readonly Pillar[] = [
        makePillar('甲', '子', [['癸', 10]]), // 木 + 水 + 水(10/10=1)
      ];
      const count = countWuxing(pillars);
      expect(count['木']).toBe(1);
      expect(count['水']).toBe(2); // 1 (zhiWuxing) + 1 (hidden)
    });

    it('should handle empty pillars array', () => {
      const count = countWuxing([]);
      expect(count['金']).toBe(0);
      expect(count['木']).toBe(0);
      expect(count['水']).toBe(0);
      expect(count['火']).toBe(0);
      expect(count['土']).toBe(0);
    });

    it('should initialize all five elements with 0', () => {
      const count = countWuxing([makePillar('甲', '寅')]);
      expect(Object.keys(count)).toHaveLength(5);
      expect(count['金']).toBe(0);
      expect(count['木']).toBeGreaterThan(0);
    });

    it('should count hidden stems with fractional weight', () => {
      const pillars: readonly Pillar[] = [
        makePillar('甲', '丑', [['己', 6], ['癸', 2], ['辛', 2]]),
      ];
      const count = countWuxing(pillars);
      // 甲 = 木(1), 丑 = 土(1), 己=土(0.6), 癸=水(0.2), 辛=金(0.2)
      expect(count['木']).toBe(1);
      expect(count['土']).toBeCloseTo(1.6, 5);
      expect(count['水']).toBeCloseTo(0.2, 5);
      expect(count['金']).toBeCloseTo(0.2, 5);
    });
  });

  describe('analyzeWuxing', () => {
    it('should return a string starting with 日主 info', () => {
      const count: Record<string, number> = { '金': 1, '木': 3, '水': 2, '火': 1, '土': 1 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('日主甲');
      expect(result).toContain('木命');
    });

    it('should identify dominant and weakest elements', () => {
      const count: Record<string, number> = { '金': 0.5, '木': 5, '水': 1, '火': 1, '土': 1 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('木');
      expect(result).toContain('最旺');
      expect(result).toContain('金');
      expect(result).toContain('最弱');
    });

    it('should say 偏旺 when count >= 4', () => {
      const count: Record<string, number> = { '金': 0, '木': 4, '水': 0, '火': 0, '土': 0 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('偏旺');
    });

    it('should say 偏弱 when count <= 1.5', () => {
      const count: Record<string, number> = { '金': 0, '木': 1, '水': 0, '火': 0, '土': 0 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('偏弱');
    });

    it('should say 中和 when count is between 1.5 and 4', () => {
      const count: Record<string, number> = { '金': 0, '木': 2, '水': 0, '火': 0, '土': 0 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('中和');
    });

    it('should handle zero total', () => {
      const count: Record<string, number> = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
      const result = analyzeWuxing('甲', count);
      expect(result).toContain('日主甲');
    });
  });
});
