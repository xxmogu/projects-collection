import {
  angularSeparation,
  findAspectMatches,
  matchAspect,
  normalizeDegree,
} from '../../src/algorithms/aspects';
import { initializeAstrologyData, resetAstrologyData } from '../../src/core/astrologyDataLoader';
import { TEST_ASTROLOGY_JSON } from '../testData';

describe('aspect algorithms', () => {
  afterEach(() => {
    resetAstrologyData();
  });

  it('normalizes degrees and calculates shortest separation', () => {
    expect(normalizeDegree(-10)).toBe(350);
    expect(normalizeDegree(370)).toBe(10);
    expect(angularSeparation(350, 10)).toBe(20);
  });

  it('matches the closest aspect within orb', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);
    const match = matchAspect(
      { planet: '太阳', degree: 10 },
      { planet: '月亮', degree: 188 },
      data.majorAspects,
      8,
    );

    expect(match?.aspect.name).toBe('冲相');
    expect(match?.orbDelta).toBe(2);
  });

  it('finds pairwise aspect matches', () => {
    const data = initializeAstrologyData(TEST_ASTROLOGY_JSON);
    const matches = findAspectMatches([
      { planet: '太阳', degree: 0 },
      { planet: '月亮', degree: 120 },
      { planet: '火星', degree: 180 },
    ], data.majorAspects);

    expect(matches.map(match => match.aspect.name)).toEqual(['拱相', '冲相']);
  });
});
