/**
 * shenshaCalculator 单元测试
 */
import { calculateShensha } from '../../src/algorithms/shenshaCalculator';

describe('shenshaCalculator', () => {
  describe('calculateShensha', () => {
    it('should return an object', () => {
      const result = calculateShensha('子', '丑', '甲', '寅', '卯');
      expect(typeof result).toBe('object');
    });

    // 天乙贵人
    it('should detect 天乙贵人 for 甲日干 with 丑', () => {
      const result = calculateShensha('丑', '寅', '甲', '卯', '辰');
      expect(result['天乙贵人']).toBeDefined();
    });

    it('should detect 天乙贵人 for 丙日干 with 亥', () => {
      const result = calculateShensha('亥', '寅', '丙', '卯', '辰');
      expect(result['天乙贵人']).toBeDefined();
    });

    // 文昌星
    it('should detect 文昌星 for 甲日干 with 巳', () => {
      const result = calculateShensha('巳', '寅', '甲', '卯', '辰');
      expect(result['文昌星']).toBeDefined();
    });

    // 桃花
    it('should detect 桃花 (寅午戌 → 卯)', () => {
      const result = calculateShensha('寅', '午', '甲', '卯', '戌');
      const found = Object.values(result).some(v => v.includes('桃花'));
      expect(found).toBe(true);
    });

    // 驿马
    it('should detect 驿马 (申子辰 → 寅)', () => {
      const result = calculateShensha('申', '子', '甲', '辰', '寅');
      const found = Object.values(result).some(v => v.includes('驿马'));
      expect(found).toBe(true);
    });

    // 羊刃
    it('should detect 羊刃 for 甲日干 with 卯', () => {
      const result = calculateShensha('子', '丑', '甲', '卯', '辰');
      expect(result['羊刃']).toBeDefined();
    });

    it('should detect 羊刃 for 丙日干 with 午', () => {
      const result = calculateShensha('子', '丑', '丙', '午', '辰');
      expect(result['羊刃']).toBeDefined();
    });

    // 禄神
    it('should detect 禄神 for 甲日干 with 寅', () => {
      const result = calculateShensha('寅', '丑', '甲', '卯', '辰');
      expect(result['禄神']).toBeDefined();
    });

    it('should detect 禄神 for 庚日干 with 申', () => {
      const result = calculateShensha('申', '丑', '庚', '卯', '辰');
      expect(result['禄神']).toBeDefined();
    });

    // 华盖
    it('should detect 华盖 (寅午戌 → 戌)', () => {
      const result = calculateShensha('寅', '午', '甲', '戌', '子');
      expect(result['华盖']).toBeDefined();
    });

    // 天德贵人
    it('should detect 天德贵人 for 寅月丁日干', () => {
      const result = calculateShensha('子', '寅', '丁', '卯', '辰');
      expect(result['天德贵人']).toBeDefined();
    });

    // 月德贵人
    it('should detect 月德贵人 for 寅月丙日干', () => {
      const result = calculateShensha('子', '寅', '丙', '卯', '辰');
      expect(result['月德贵人']).toBeDefined();
    });

    // 空亡
    it('should detect 空亡', () => {
      // 甲子旬空戌亥
      const result = calculateShensha('子', '丑', '甲', '子', '戌');
      expect(result['空亡']).toBeDefined();
    });

    // 劫煞
    it('should detect 劫煞 (寅午戌 → 亥)', () => {
      const result = calculateShensha('寅', '午', '甲', '戌', '亥');
      expect(result['劫煞']).toBeDefined();
    });

    // 亡神
    it('should detect 亡神 (寅午戌 → 巳)', () => {
      const result = calculateShensha('寅', '午', '甲', '戌', '巳');
      expect(result['亡神']).toBeDefined();
    });

    // 将星
    it('should detect 将星 (寅午戌 → 午)', () => {
      const result = calculateShensha('寅', '午', '甲', '戌', '子');
      expect(result['将星']).toBeDefined();
    });

    // 金舆
    it('should detect 金舆 for 甲日干 with 辰', () => {
      const result = calculateShensha('辰', '丑', '甲', '卯', '寅');
      expect(result['金舆']).toBeDefined();
    });

    // 学堂
    it('should detect 学堂 for 甲日干 with 亥', () => {
      const result = calculateShensha('亥', '丑', '甲', '卯', '辰');
      expect(result['学堂']).toBeDefined();
    });

    // 词馆
    it('should detect 词馆 for 甲日干 with 寅', () => {
      const result = calculateShensha('寅', '丑', '甲', '卯', '辰');
      expect(result['词馆']).toBeDefined();
    });

    // 阴性测试
    it('should not detect 天乙贵人 when no matching zhi', () => {
      const result = calculateShensha('寅', '卯', '甲', '辰', '巳');
      expect(result['天乙贵人']).toBeUndefined();
    });

    // 确定性
    it('should be deterministic', () => {
      const r1 = calculateShensha('子', '丑', '甲', '寅', '卯');
      const r2 = calculateShensha('子', '丑', '甲', '寅', '卯');
      expect(r1).toEqual(r2);
    });
  });
});
