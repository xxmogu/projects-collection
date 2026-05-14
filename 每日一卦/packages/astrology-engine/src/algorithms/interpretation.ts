import type { AstrologyHouse, AstrologyPlanet, ZodiacSign } from '../core/types';

function splitTraits(value: string): readonly string[] {
  return Object.freeze(value.split(/[、,，]/).map(item => item.trim()).filter(Boolean));
}

export function buildProfileSummary(
  sign: ZodiacSign,
  rulingPlanet: AstrologyPlanet | null,
  naturalHouse: AstrologyHouse | null,
): string {
  const ruler = rulingPlanet ? `由${rulingPlanet.name}主宰` : `主宰星为${sign.rulingPlanet}`;
  const house = naturalHouse ? `对应${naturalHouse.name}` : `对应${sign.house}`;
  return `${sign.name}${sign.symbol}属于${sign.element}象、${sign.quality}星座，${ruler}，${house}。${sign.interpretation}`;
}

export function getStrengths(sign: ZodiacSign): readonly string[] {
  return splitTraits(sign.positiveTraits);
}

export function getChallenges(sign: ZodiacSign): readonly string[] {
  return splitTraits(sign.negativeTraits);
}
