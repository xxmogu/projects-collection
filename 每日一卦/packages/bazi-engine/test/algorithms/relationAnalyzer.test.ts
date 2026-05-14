/**
 * relationAnalyzer 单元测试
 * 十神关系推导
 */
import { getShishen } from '../../src/algorithms/relationAnalyzer';

describe('relationAnalyzer', () => {
  describe('getShishen', () => {
    // 以甲木为日主
    it('should return 比肩 for same element same yinyang (甲-甲)', () => {
      const result = getShishen('甲', '甲');
      expect(result.name).toBe('比肩');
      expect(result.category).toBe('同我');
    });

    it('should return 劫财 for same element different yinyang (甲-乙)', () => {
      const result = getShishen('甲', '乙');
      expect(result.name).toBe('劫财');
    });

    it('should return 食神 for I-generate same yinyang (甲-丙)', () => {
      const result = getShishen('甲', '丙');
      expect(result.name).toBe('食神');
      expect(result.category).toBe('我生');
    });

    it('should return 伤官 for I-generate different yinyang (甲-丁)', () => {
      const result = getShishen('甲', '丁');
      expect(result.name).toBe('伤官');
    });

    it('should return 偏印 for generate-me same yinyang (甲-壬)', () => {
      const result = getShishen('甲', '壬');
      expect(result.name).toBe('偏印');
    });

    it('should return 正印 for generate-me different yinyang (甲-癸)', () => {
      const result = getShishen('甲', '癸');
      expect(result.name).toBe('正印');
    });

    it('should return 七杀 for overcome-me same yinyang (甲-庚)', () => {
      const result = getShishen('甲', '庚');
      expect(result.name).toBe('七杀');
      expect(result.category).toBe('克我');
    });

    it('should return 正官 for overcome-me different yinyang (甲-辛)', () => {
      const result = getShishen('甲', '辛');
      expect(result.name).toBe('正官');
    });

    it('should return 偏财 for I-overcome same yinyang (甲-戊)', () => {
      const result = getShishen('甲', '戊');
      expect(result.name).toBe('偏财');
      expect(result.category).toBe('我克');
    });

    it('should return 正财 for I-overcome different yinyang (甲-己)', () => {
      const result = getShishen('甲', '己');
      expect(result.name).toBe('正财');
    });

    // 以丙火为日主
    it('should work with 丙火 as day master', () => {
      const r1 = getShishen('丙', '丙');
      expect(r1.name).toBe('比肩');

      const r2 = getShishen('丙', '甲');
      expect(r2.name).toBe('偏印');
    });

    // 以庚金为日主
    it('should work with 庚金 as day master', () => {
      const r1 = getShishen('庚', '丙');
      expect(r1.name).toBe('七杀');

      const r2 = getShishen('庚', '壬');
      expect(r2.name).toBe('食神');
    });

    it('should be deterministic', () => {
      const r1 = getShishen('甲', '丙');
      const r2 = getShishen('甲', '丙');
      expect(r1).toEqual(r2);
    });
  });
});
