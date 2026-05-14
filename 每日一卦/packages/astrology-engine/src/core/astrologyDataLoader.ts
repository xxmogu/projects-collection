import type {
  AspectEntry,
  AstrologyAspect,
  AstrologyData,
  AstrologyDataJson,
  AstrologyHouse,
  AstrologyPlanet,
  ZodiacSign,
} from './types';

let astrologyData: AstrologyData | null = null;

function splitList(value: string): readonly string[] {
  return Object.freeze(value.split(/[、,，]/).map(item => item.trim()).filter(Boolean));
}

function parseAngle(angle: string): number {
  const match = angle.match(/\d+/);
  if (!match) {
    throw new Error(`Invalid aspect angle: ${angle}`);
  }
  return Number.parseInt(match[0], 10);
}

function normalizeAspect(entry: AspectEntry, category: 'major' | 'minor'): AstrologyAspect {
  return {
    name: entry.name,
    nameEn: entry.name_en ?? '',
    angle: parseAngle(entry.angle),
    orb: entry.orb ?? '',
    nature: entry.nature ?? '',
    meaning: entry.meaning,
    interpretation: entry.interpretation ?? entry.meaning,
    category,
  };
}

export function initializeAstrologyData(json: AstrologyDataJson): AstrologyData {
  if (astrologyData) {
    return astrologyData;
  }

  const signs = Object.freeze(json.zodiac_signs.signs.map((sign): ZodiacSign => ({
    name: sign.name,
    nameEn: sign.name_en,
    symbol: sign.symbol,
    dateRange: sign.date_range,
    element: sign.element,
    quality: sign.quality,
    rulingPlanet: sign.ruling_planet,
    polarity: sign.polarity,
    house: sign.house,
    bodyPart: sign.body_part,
    color: sign.color,
    gemstone: sign.gemstone,
    keywords: splitList(sign.keywords),
    positiveTraits: sign.positive_traits,
    negativeTraits: sign.negative_traits,
    interpretation: sign.interpretation,
  })));

  const planets = Object.freeze(json.planets.planets.map((planet): AstrologyPlanet => ({
    name: planet.name,
    nameEn: planet.name_en,
    symbol: planet.symbol,
    category: planet.category,
    rules: planet.rules,
    exaltation: planet.exaltation,
    detriment: planet.detriment,
    fall: planet.fall,
    cycle: planet.cycle,
    meaning: planet.meaning,
    interpretation: planet.interpretation,
  })));

  const houses = Object.freeze(json.houses.houses.map((house): AstrologyHouse => ({
    number: house.number,
    name: house.name,
    nameEn: house.name_en,
    area: house.area,
    naturalSign: house.natural_sign,
    naturalRuler: house.natural_ruler,
  })));

  const majorAspects = Object.freeze(json.aspects.major_aspects.map(item => normalizeAspect(item, 'major')));
  const minorAspects = Object.freeze(json.aspects.minor_aspects.map(item => normalizeAspect(item, 'minor')));
  const aspects = Object.freeze([...majorAspects, ...minorAspects]);

  astrologyData = Object.freeze({
    signs,
    signByName: new Map(signs.map(sign => [sign.name, sign])),
    planets,
    planetByName: new Map(planets.map(planet => [planet.name, planet])),
    houses,
    houseByNumber: new Map(houses.map(house => [house.number, house])),
    aspects,
    majorAspects,
    minorAspects,
  });

  return astrologyData;
}

export function getAstrologyData(): AstrologyData {
  if (!astrologyData) {
    throw new Error('Astrology data has not been initialized. Call initializeAstrologyData() first.');
  }
  return astrologyData;
}

export function resetAstrologyData(): void {
  astrologyData = null;
}
