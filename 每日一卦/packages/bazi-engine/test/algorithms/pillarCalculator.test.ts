/**
 * pillarCalculator 单元测试
 * 覆盖四柱计算核心算法
 */
import {
  gregorianToJD, getDayGanzhi, getYearGanzhi,
  getCurrentJieqi, getMonthGanzhi, getHourGanzhi,
  calculatePillars,
} from '../../src/algorithms/pillarCalculator';
import { TEST_INPUT, TEST_INPUT_BEFORE_LICHUN } from '../testData';

describe('pillarCalculator', () => {
  describe('gregorianToJD', () => {
    it('should compute JD for known date', () => {
      const jd = gregorianToJD(2000, 1, 1);
      expect(jd).toBeGreaterThan(2450000);
    });

    it('should compute JD for 1900-01-01 (reference date)', () => {
      const jd = gregorianToJD(1900, 1, 1);
      expect(jd).toBeCloseTo(2415020.5, 0);
    });

    it('should handle January (month <= 2 adjustment)', () => {
      const jd = gregorianToJD(2020, 1, 15);
      expect(jd).toBeGreaterThan(2450000);
    });

    it('should handle February', () => {
      const jd = gregorianToJD(2020, 2, 15);
      expect(jd).toBeGreaterThan(2450000);
    });

    it('should be monotonic with date', () => {
      const jd1 = gregorianToJD(2020, 1, 1);
      const jd2 = gregorianToJD(2020, 1, 2);
      expect(jd2).toBeGreaterThan(jd1);
    });
  });

  describe('getDayGanzhi', () => {
    it('should return valid ganzhi pair', () => {
      const [gan, zhi] = getDayGanzhi(1984, 2, 15);
      expect(gan).toBeTruthy();
      expect(zhi).toBeTruthy();
      expect(gan.length).toBe(1);
      expect(zhi.length).toBe(1);
    });

    it('should return same result for same input', () => {
      const r1 = getDayGanzhi(2000, 6, 15);
      const r2 = getDayGanzhi(2000, 6, 15);
      expect(r1).toEqual(r2);
    });

    it('should give result on 60-day cycle boundary', () => {
      const [g1] = getDayGanzhi(1900, 1, 1);
      expect(g1).toBe('甲');
    });
  });

  describe('getYearGanzhi', () => {
    it('should accept yearAdjust parameter', () => {
      const [gan, zhi] = getYearGanzhi(1984, 0);
      expect(gan).toBeTruthy();
      expect(zhi).toBeTruthy();
    });

    it('should adjust year with yearAdjust = -1', () => {
      const normal = getYearGanzhi(1984, 0);
      const adjusted = getYearGanzhi(1984, -1);
      expect(normal).not.toEqual(adjusted);
    });

    it('should produce 1984 as 甲子 year', () => {
      const [gan, zhi] = getYearGanzhi(1984, 0);
      expect(gan).toBe('甲');
      expect(zhi).toBe('子');
    });
  });

  describe('getCurrentJieqi', () => {
    it('should return monthZhi and yearAdjust for spring date', () => {
      const [monthZhi, yearAdjust] = getCurrentJieqi(2, 15);
      expect(monthZhi).toBe('寅'); // 立春后为寅月
      expect(yearAdjust).toBe(0);
    });

    it('should return yearAdjust = -1 before 立春', () => {
      const yearAdjust = getCurrentJieqi(1, 15)[1];
      expect(yearAdjust).toBe(-1);
    });

    it('should handle early January before 小寒', () => {
      const [monthZhi, yearAdjust] = getCurrentJieqi(1, 3);
      expect(monthZhi).toBe('丑');
      expect(yearAdjust).toBe(-1);
    });
  });

  describe('getMonthGanzhi', () => {
    it('should return valid ganzhi for month pillar', () => {
      const [gan, zhi] = getMonthGanzhi('甲', '寅');
      expect(gan).toBe('丙'); // 甲年寅月 → 丙寅
      expect(zhi).toBe('寅');
    });

    it('should handle different year gan', () => {
      const [gan1] = getMonthGanzhi('甲', '寅');
      const [gan2] = getMonthGanzhi('乙', '寅');
      expect(gan1).not.toEqual(gan2);
    });
  });

  describe('getHourGanzhi', () => {
    it('should return valid ganzhi for hour pillar', () => {
      const [gan, zhi] = getHourGanzhi('甲', 8);
      expect(zhi).toBe('辰');
      expect(gan).toBeTruthy();
    });

    it('should handle midnight', () => {
      const zhi = getHourGanzhi('甲', 0)[1];
      expect(zhi).toBe('子');
    });
  });

  describe('calculatePillars', () => {
    it('should return four pillars', () => {
      const pillars = calculatePillars(
        TEST_INPUT.year, TEST_INPUT.month, TEST_INPUT.day, TEST_INPUT.hour,
      );
      expect(pillars).toHaveLength(4);
      const [year, month, day, hour] = pillars;
      expect(year.ganzhi.length).toBe(2);
      expect(month.ganzhi.length).toBe(2);
      expect(day.ganzhi.length).toBe(2);
      expect(hour.ganzhi.length).toBe(2);
    });

    it('should apply yearAdjust for pre-立春 dates', () => {
      const pillars = calculatePillars(
        TEST_INPUT_BEFORE_LICHUN.year,
        TEST_INPUT_BEFORE_LICHUN.month,
        TEST_INPUT_BEFORE_LICHUN.day,
        TEST_INPUT_BEFORE_LICHUN.hour,
      );
      // 1984-01-15 in pre-立春 should get 1983's year pillar (癸亥)
      expect(pillars[0].gan).toBe('癸');
      expect(pillars[0].zhi).toBe('亥');
    });

    it('should produce consistent results', () => {
      const r1 = calculatePillars(2000, 6, 15, 12);
      const r2 = calculatePillars(2000, 6, 15, 12);
      expect(r1).toEqual(r2);
    });

    it('should populate all pillar fields', () => {
      const pillars = calculatePillars(2000, 6, 15, 12);
      for (const p of pillars) {
        expect(p.nayin).toBeTruthy();
        expect(p.hiddenStems.length).toBeGreaterThanOrEqual(1);
        expect(p.ganWuxing).toBeTruthy();
        expect(p.zhiWuxing).toBeTruthy();
      }
    });
  });
});
