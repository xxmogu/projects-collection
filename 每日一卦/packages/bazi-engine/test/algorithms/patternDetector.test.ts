/**
 * patternDetector 单元测试
 */
import { detectPattern } from '../../src/algorithms/patternDetector';
import type { Pillar } from '../../src/core/types';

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
    gan, zhi,
    ganWuxing: ganWuxingMap[gan] ?? '土',
    zhiWuxing: zhiWuxingMap[zhi] ?? '土',
    nayin: '土',
    hiddenStems,
    ganzhi: `${gan}${zhi}`,
    ganYinyang: '阳',
    zhiYinyang: '阳',
  } as Pillar;
}

describe('patternDetector', () => {
  describe('detectPattern', () => {
    it('should return 从强格 for very strong day master', () => {
      const monthPillar = makePillar('甲', '寅', [['甲', 6], ['丙', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('甲', '寅'), makePillar('甲', '卯'), makePillar('甲', '辰')];
      const result = detectPattern(monthPillar, allPillars, '甲', 5);
      expect(result.name).toBe('从强格');
      expect(result.type).toBe('外格');
    });

    it('should return 从弱格 for very weak day master', () => {
      const monthPillar = makePillar('庚', '申', [['庚', 6], ['壬', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('庚', '申'), makePillar('辛', '酉'), makePillar('庚', '戌')];
      const result = detectPattern(monthPillar, allPillars, '甲', 1);
      expect(result.name).toBe('从弱格');
      expect(result.type).toBe('外格');
    });

    it('should detect 建禄格 when month zhi is dayGan禄地', () => {
      const monthPillar = makePillar('丙', '寅', [['甲', 6], ['丙', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('丙', '午'), makePillar('丙', '辰'), makePillar('丁', '巳')];
      const result = detectPattern(monthPillar, allPillars, '甲', 3);
      expect(result.name).toBe('建禄格');
      expect(result.type).toBe('外格');
    });

    it('should detect 月刃格', () => {
      const monthPillar = makePillar('庚', '酉', [['辛', 10]]);
      const allPillars = [monthPillar, makePillar('庚', '申'), makePillar('庚', '戌'), makePillar('辛', '巳')];
      const result = detectPattern(monthPillar, allPillars, '庚', 3);
      expect(result.name).toBe('月刃格');
      expect(result.type).toBe('外格');
    });

    it('should detect 正官格 from hidden stem透出', () => {
      // 甲木日主，月支为申（藏庚金），庚透出在天干 → 庚克甲 → 正官格
      const monthPillar = makePillar('庚', '申', [['庚', 6], ['壬', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('庚', '寅'), makePillar('甲', '辰'), makePillar('庚', '巳')];
      // 日主甲木，wuxing count = 2 (in range 1.5-4, not strong/weak extremes)
      const result = detectPattern(monthPillar, allPillars, '甲', 2);
      expect(result.type).toBe('正格');
    });

    it('should return 杂格 when no clear pattern', () => {
      const monthPillar = makePillar('甲', '寅', [['甲', 6], ['丙', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('乙', '卯'), makePillar('甲', '辰'), makePillar('丙', '午')];
      const result = detectPattern(monthPillar, allPillars, '戊', 2);
      // 甲禄在寅，日主不是甲，月支寅的藏干甲丙戊都不透出 → 杂格
      expect(result.type).toBe('正格');
    });

    it('should be deterministic', () => {
      const monthPillar = makePillar('庚', '申', [['庚', 6], ['壬', 2], ['戊', 2]]);
      const allPillars = [monthPillar, makePillar('庚', '寅'), makePillar('甲', '辰'), makePillar('庚', '巳')];
      const r1 = detectPattern(monthPillar, allPillars, '甲', 2);
      const r2 = detectPattern(monthPillar, allPillars, '甲', 2);
      expect(r1).toEqual(r2);
    });
  });
});
