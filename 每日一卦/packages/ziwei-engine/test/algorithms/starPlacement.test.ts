import { assignSihua, placeAuxiliaryStars, placeMajorStars } from '../../src/algorithms/starPlacement';
import { initializeZiweiData, resetZiweiData } from '../../src/core/ziweiDataLoader';
import { TEST_ZIWEI_JSON } from '../testData';

describe('starPlacement', () => {
  afterEach(() => {
    resetZiweiData();
  });

  it('places all major and auxiliary stars deterministically', () => {
    const data = initializeZiweiData(TEST_ZIWEI_JSON);
    const input = { year: 1992, month: 5, day: 10, hour: 9, gender: 'female' as const };

    const major = placeMajorStars(data.majorStars, input);
    const auxiliary = placeAuxiliaryStars(data.auxiliaryStars, input);

    expect(major).toHaveLength(3);
    expect(auxiliary).toHaveLength(2);
    expect(major[0].palaceIndex).toBe(placeMajorStars(data.majorStars, input)[0].palaceIndex);
  });

  it('assigns sihua targets by heavenly stem rules', () => {
    const data = initializeZiweiData(TEST_ZIWEI_JSON);
    const input = { year: 2024, month: 5, day: 10, hour: 9, gender: 'male' as const };
    const major = placeMajorStars(data.majorStars, input);

    const sihua = assignSihua(data.sihua, major, '甲');

    expect(sihua[0].targetStarName).toBe('廉贞');
    expect(sihua[0].palaceIndex).not.toBeNull();
  });
});
