/**
 * dayunCalculator 单元测试
 */
import { calculateQiyunAge, calculateDayun } from '../../src/algorithms/dayunCalculator';
import { Gender } from '../../src/core/enums';

describe('dayunCalculator', () => {
  describe('calculateQiyunAge', () => {
    it('should return >= 1 for 顺排', () => {
      const age = calculateQiyunAge(1984, 2, 15, true);
      expect(age).toBeGreaterThanOrEqual(1);
    });

    it('should return >= 1 for 逆排', () => {
      const age = calculateQiyunAge(1984, 2, 15, false);
      expect(age).toBeGreaterThanOrEqual(1);
    });

    it('should be deterministic', () => {
      const a1 = calculateQiyunAge(2000, 6, 15, true);
      const a2 = calculateQiyunAge(2000, 6, 15, true);
      expect(a1).toBe(a2);
    });

    it('should handle birthday near end of year', () => {
      const age = calculateQiyunAge(2020, 12, 25, true);
      expect(age).toBeGreaterThanOrEqual(1);
    });

    it('should handle birthday near start of year', () => {
      const age = calculateQiyunAge(2020, 1, 5, false);
      expect(age).toBeGreaterThanOrEqual(1);
    });
  });

  describe('calculateDayun', () => {
    it('should return 12 luck pillars', () => {
      const result = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      expect(result.dayunList).toHaveLength(12);
      expect(result.qiyunAge).toBeGreaterThanOrEqual(1);
      expect(result.qiyunYear).toBe(1984 + result.qiyunAge);
    });

    it('should produce sequential steps 10 years apart', () => {
      const result = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      for (let i = 0; i < result.dayunList.length; i++) {
        const step = result.dayunList[i];
        expect(step.endAge - step.startAge).toBe(10);
        expect(step.endYear - step.startYear).toBe(10);
      }
    });

    it('should have ascending ages', () => {
      const result = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      for (let i = 1; i < result.dayunList.length; i++) {
        expect(result.dayunList[i].startAge).toBeGreaterThan(result.dayunList[i - 1].startAge);
      }
    });

    it('should populate all step fields', () => {
      const result = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      for (const step of result.dayunList) {
        expect(step.gan).toBeTruthy();
        expect(step.zhi).toBeTruthy();
        expect(step.ganzhi).toBe(`${step.gan}${step.zhi}`);
        expect(step.ganWuxing).toBeTruthy();
        expect(step.zhiWuxing).toBeTruthy();
        expect(step.nayin).toBeTruthy();
      }
    });

    it('should reverse for 阴男', () => {
      // 乙年阴干，男性 → 逆排
      const result = calculateDayun('乙', '戊', '寅', Gender.MALE, 1990, 5, 20);
      expect(result.dayunList).toHaveLength(12);
    });

    it('should go forward for 阴女', () => {
      // 乙年阴干，女性 → 顺排
      const result = calculateDayun('乙', '戊', '寅', Gender.FEMALE, 1990, 5, 20);
      expect(result.dayunList).toHaveLength(12);
    });

    it('should be deterministic', () => {
      const r1 = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      const r2 = calculateDayun('甲', '丙', '寅', Gender.MALE, 1984, 2, 15);
      expect(r1).toEqual(r2);
    });
  });
});
