export interface AstrologyInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour?: number;
  readonly minute?: number;
}

export interface ZodiacSignEntry {
  readonly name: string;
  readonly name_en: string;
  readonly symbol: string;
  readonly date_range: string;
  readonly element: string;
  readonly quality: string;
  readonly ruling_planet: string;
  readonly polarity: string;
  readonly house: string;
  readonly body_part: string;
  readonly color: string;
  readonly gemstone: string;
  readonly keywords: string;
  readonly positive_traits: string;
  readonly negative_traits: string;
  readonly interpretation: string;
}

export interface PlanetEntry {
  readonly name: string;
  readonly name_en: string;
  readonly symbol: string;
  readonly category: string;
  readonly rules: string;
  readonly exaltation: string;
  readonly detriment: string;
  readonly fall: string;
  readonly cycle: string;
  readonly meaning: string;
  readonly interpretation: string;
}

export interface HouseEntry {
  readonly number: number;
  readonly name: string;
  readonly name_en: string;
  readonly area: string;
  readonly natural_sign: string;
  readonly natural_ruler: string;
}

export interface AspectEntry {
  readonly name: string;
  readonly name_en?: string;
  readonly angle: string;
  readonly orb?: string;
  readonly nature?: string;
  readonly meaning: string;
  readonly interpretation?: string;
}

export interface AstrologyDataJson {
  readonly description: string;
  readonly source: string;
  readonly total_categories: number;
  readonly categories: readonly string[];
  readonly zodiac_signs: {
    readonly name: string;
    readonly description: string;
    readonly signs: readonly ZodiacSignEntry[];
  };
  readonly planets: {
    readonly name: string;
    readonly description: string;
    readonly planets: readonly PlanetEntry[];
  };
  readonly houses: {
    readonly name: string;
    readonly description: string;
    readonly houses: readonly HouseEntry[];
  };
  readonly aspects: {
    readonly name: string;
    readonly description: string;
    readonly major_aspects: readonly AspectEntry[];
    readonly minor_aspects: readonly AspectEntry[];
  };
}

export interface ZodiacSign {
  readonly name: string;
  readonly nameEn: string;
  readonly symbol: string;
  readonly dateRange: string;
  readonly element: string;
  readonly quality: string;
  readonly rulingPlanet: string;
  readonly polarity: string;
  readonly house: string;
  readonly bodyPart: string;
  readonly color: string;
  readonly gemstone: string;
  readonly keywords: readonly string[];
  readonly positiveTraits: string;
  readonly negativeTraits: string;
  readonly interpretation: string;
}

export interface AstrologyPlanet {
  readonly name: string;
  readonly nameEn: string;
  readonly symbol: string;
  readonly category: string;
  readonly rules: string;
  readonly exaltation: string;
  readonly detriment: string;
  readonly fall: string;
  readonly cycle: string;
  readonly meaning: string;
  readonly interpretation: string;
}

export interface AstrologyHouse {
  readonly number: number;
  readonly name: string;
  readonly nameEn: string;
  readonly area: string;
  readonly naturalSign: string;
  readonly naturalRuler: string;
}

export interface AstrologyAspect {
  readonly name: string;
  readonly nameEn: string;
  readonly angle: number;
  readonly orb: string;
  readonly nature: string;
  readonly meaning: string;
  readonly interpretation: string;
  readonly category: 'major' | 'minor';
}

export interface AstrologyData {
  readonly signs: readonly ZodiacSign[];
  readonly signByName: ReadonlyMap<string, ZodiacSign>;
  readonly planets: readonly AstrologyPlanet[];
  readonly planetByName: ReadonlyMap<string, AstrologyPlanet>;
  readonly houses: readonly AstrologyHouse[];
  readonly houseByNumber: ReadonlyMap<number, AstrologyHouse>;
  readonly aspects: readonly AstrologyAspect[];
  readonly majorAspects: readonly AstrologyAspect[];
  readonly minorAspects: readonly AstrologyAspect[];
}

export interface PlanetPosition {
  readonly planet: string;
  readonly degree: number;
}

export interface AspectMatch {
  readonly from: PlanetPosition;
  readonly to: PlanetPosition;
  readonly aspect: AstrologyAspect;
  readonly separation: number;
  readonly orbDelta: number;
}

export interface AstrologyProfile {
  readonly input: AstrologyInput;
  readonly sunSign: ZodiacSign;
  readonly rulingPlanet: AstrologyPlanet | null;
  readonly naturalHouse: AstrologyHouse | null;
  readonly summary: string;
  readonly strengths: readonly string[];
  readonly challenges: readonly string[];
}
