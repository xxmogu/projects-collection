import type {
  AspectMatch,
  AstrologyDataJson,
  AstrologyInput,
  AstrologyProfile,
  PlanetPosition,
} from './core/types';
import { getAstrologyData, initializeAstrologyData } from './core/astrologyDataLoader';
import { findAspectMatches } from './algorithms/aspects';
import { buildProfileSummary, getChallenges, getStrengths } from './algorithms/interpretation';
import { findNaturalHouse, findRulingPlanet, getSunSign } from './algorithms/zodiac';

export class AstrologyEngine {
  constructor(data?: AstrologyDataJson) {
    if (data) {
      initializeAstrologyData(data);
    }
  }

  createProfile(input: AstrologyInput): AstrologyProfile {
    this.validateInput(input);
    const data = getAstrologyData();
    const sunSign = getSunSign(input.month, input.day, data.signs);
    const rulingPlanet = findRulingPlanet(sunSign, data.planets);
    const naturalHouse = findNaturalHouse(sunSign, data.houses);

    return {
      input,
      sunSign,
      rulingPlanet,
      naturalHouse,
      summary: buildProfileSummary(sunSign, rulingPlanet, naturalHouse),
      strengths: getStrengths(sunSign),
      challenges: getChallenges(sunSign),
    };
  }

  analyzeAspects(
    positions: readonly PlanetPosition[],
    includeMinor = false,
    orb = 8,
  ): readonly AspectMatch[] {
    const data = getAstrologyData();
    const aspects = includeMinor ? data.aspects : data.majorAspects;
    return findAspectMatches(positions, aspects, orb);
  }

  private validateInput(input: AstrologyInput): void {
    const date = new Date(Date.UTC(input.year, input.month - 1, input.day));
    const valid = date.getUTCFullYear() === input.year &&
      date.getUTCMonth() === input.month - 1 &&
      date.getUTCDate() === input.day;

    if (!valid) {
      throw new Error('Invalid Gregorian date.');
    }
  }
}
