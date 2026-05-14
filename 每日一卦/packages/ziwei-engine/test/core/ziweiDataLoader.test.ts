import {
  getZiweiData,
  initializeZiweiData,
  resetZiweiData,
} from '../../src/core/ziweiDataLoader';
import { TEST_ZIWEI_JSON } from '../testData';

describe('ziweiDataLoader', () => {
  afterEach(() => {
    resetZiweiData();
  });

  it('initializes normalized data and lookup maps', () => {
    const data = initializeZiweiData(TEST_ZIWEI_JSON);

    expect(data.majorStars).toHaveLength(3);
    expect(data.palaces).toHaveLength(12);
    expect(data.sihua).toHaveLength(2);
    expect(data.auxiliaryStars).toHaveLength(2);
    expect(data.majorStarByName.get('紫微')?.groupName).toBe('北斗星系');
    expect(data.palaceByName.get('财帛宫')?.relatedTo).toBe('财帛宫 related');
    expect(data.majorStarByName.get('天机')?.keywords).toContain('智慧');
  });

  it('is idempotent and freezes normalized arrays', () => {
    const data1 = initializeZiweiData(TEST_ZIWEI_JSON);
    const data2 = initializeZiweiData({ ...TEST_ZIWEI_JSON, description: 'changed' });

    expect(data1).toBe(data2);
    expect(Object.isFrozen(data1)).toBe(true);
    expect(Object.isFrozen(data1.majorStars)).toBe(true);
    expect(Object.isFrozen(data1.palaces)).toBe(true);
  });

  it('throws before initialization', () => {
    expect(() => getZiweiData()).toThrow('Ziwei data has not been initialized');
  });
});
