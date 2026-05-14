import { AstrologyEngine } from '../../src/AstrologyEngine';
import { resetAstrologyData } from '../../src/core/astrologyDataLoader';
import { TEST_ASTROLOGY_JSON } from '../testData';

describe('AstrologyEngine', () => {
  afterEach(() => {
    resetAstrologyData();
  });

  it('creates a sun-sign profile', () => {
    const engine = new AstrologyEngine(TEST_ASTROLOGY_JSON);
    const profile = engine.createProfile({ year: 1992, month: 5, day: 10 });

    expect(profile.sunSign.name).toBe('金牛座');
    expect(profile.rulingPlanet?.name).toBe('金星');
    expect(profile.summary).toContain('金牛座');
    expect(profile.strengths).toContain('勇敢');
    expect(profile.challenges).toContain('冲动');
  });

  it('analyzes aspects through initialized data', () => {
    const engine = new AstrologyEngine(TEST_ASTROLOGY_JSON);
    const matches = engine.analyzeAspects([
      { planet: '太阳', degree: 0 },
      { planet: '月亮', degree: 72 },
    ], true);

    expect(matches[0].aspect.name).toBe('五分相');
  });

  it('throws on invalid dates', () => {
    const engine = new AstrologyEngine(TEST_ASTROLOGY_JSON);

    expect(() => engine.createProfile({ year: 2023, month: 2, day: 29 }))
      .toThrow('Invalid Gregorian date');
  });
});
