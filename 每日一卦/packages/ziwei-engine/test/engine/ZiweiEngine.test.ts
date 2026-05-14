import { ZiweiEngine } from '../../src/ZiweiEngine';
import { resetZiweiData } from '../../src/core/ziweiDataLoader';
import { TEST_ZIWEI_JSON } from '../testData';

describe('ZiweiEngine', () => {
  afterEach(() => {
    resetZiweiData();
  });

  it('calculates a display-ready ziwei result', () => {
    const engine = new ZiweiEngine(TEST_ZIWEI_JSON);
    const result = engine.calculate({
      year: 1992,
      month: 5,
      day: 10,
      hour: 9,
      gender: 'female',
    });

    expect(result.palaces).toHaveLength(12);
    expect(result.mainStars).toHaveLength(3);
    expect(result.mingPalace.palace.name).toBe('命宫');
    expect(result.summary).toContain('命主属');
    expect(result.career).toBeTruthy();
    expect(result.wealth).toBeTruthy();
  });

  it('throws on invalid input', () => {
    const engine = new ZiweiEngine(TEST_ZIWEI_JSON);

    expect(() => engine.calculate({
      year: 2024,
      month: 2,
      day: 30,
      hour: 9,
      gender: 'male',
    })).toThrow('Invalid Gregorian date');
  });
});
