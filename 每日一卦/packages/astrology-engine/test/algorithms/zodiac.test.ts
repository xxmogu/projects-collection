import { findNaturalHouse, findRulingPlanet, getSunSign } from '../../src/algorithms/zodiac';
import { initializeAstrologyData, resetAstrologyData } from '../../src/core/astrologyDataLoader';
import { TEST_ASTROLOGY_JSON } from '../testData';

describe('zodiac algorithms', () => {
  afterEach(() => {
    resetAstrologyData();
  });

  it('finds sun signs on normal and year-crossing ranges', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);

    expect(getSunSign(3, 21, data.signs).name).toBe('白羊座');
    expect(getSunSign(5, 10, data.signs).name).toBe('金牛座');
    expect(getSunSign(1, 1, data.signs).name).toBe('摩羯座');
  });

  it('finds ruling planet and natural house', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);
    const sign = getSunSign(3, 21, data.signs);

    expect(findRulingPlanet(sign, data.planets)?.name).toBe('火星');
    expect(findNaturalHouse(sign, data.houses)?.number).toBe(1);
  });

  it('rejects invalid month/day values', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);

    expect(() => getSunSign(2, 30, data.signs)).toThrow('Invalid month/day');
  });
});
