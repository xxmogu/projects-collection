import {
  getAstrologyData,
  initializeAstrologyData,
  resetAstrologyData,
} from '../../src/core/astrologyDataLoader';
import { TEST_ASTROLOGY_JSON } from '../testData';

describe('astrologyDataLoader', () => {
  afterEach(() => {
    resetAstrologyData();
  });

  it('initializes normalized data and lookup maps', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);

    expect(data.signs).toHaveLength(12);
    expect(data.planets).toHaveLength(2);
    expect(data.houses).toHaveLength(12);
    expect(data.majorAspects).toHaveLength(3);
    expect(data.minorAspects).toHaveLength(1);
    expect(data.signByName.get('白羊座')?.nameEn).toBe('Aries');
    expect(data.majorAspects[1].angle).toBe(180);
  });

  it('is idempotent and freezes normalized arrays', () => {
    const data1 = initializeAstrologyData(TEST_ASTROLOGY_JSON);
    const data2 = initializeAstrologyData({ ...TEST_ASTROLOGY_JSON, description: 'changed' });

    expect(data1).toBe(data2);
    expect(Object.isFrozen(data1)).toBe(true);
    expect(Object.isFrozen(data1.signs)).toBe(true);
    expect(Object.isFrozen(data1.aspects)).toBe(true);
  });

  it('throws before initialization', () => {
    expect(() => getAstrologyData()).toThrow('Astrology data has not been initialized');
  });
});
