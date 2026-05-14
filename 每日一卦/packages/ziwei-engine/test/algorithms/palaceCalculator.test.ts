import {
  calculateBodyPalaceIndex,
  calculateMingPalaceIndex,
  dayOfYear,
  earthlyBranchForPalace,
  getHourBranchIndex,
  getYearStemBranch,
} from '../../src/algorithms/palaceCalculator';

describe('palaceCalculator', () => {
  it('calculates stem branch and zodiac from Gregorian year', () => {
    const result = getYearStemBranch(2024);

    expect(result.stem).toBe('甲');
    expect(result.branch).toBe('辰');
    expect(result.zodiac).toBe('龙');
  });

  it('maps civil hours to earthly branch indexes', () => {
    expect(getHourBranchIndex(23)).toBe(0);
    expect(getHourBranchIndex(0)).toBe(0);
    expect(getHourBranchIndex(1)).toBe(1);
    expect(getHourBranchIndex(9)).toBe(5);
  });

  it('calculates ming and body palace indexes', () => {
    expect(calculateMingPalaceIndex(5, 9)).toBe(1);
    expect(calculateBodyPalaceIndex(5, 9)).toBe(11);
    expect(earthlyBranchForPalace(1, 0)).toBe('丑');
  });

  it('validates dates through day of year calculation', () => {
    expect(dayOfYear(2024, 2, 29)).toBe(60);
    expect(() => dayOfYear(2023, 2, 29)).toThrow('Invalid Gregorian date');
  });
});
