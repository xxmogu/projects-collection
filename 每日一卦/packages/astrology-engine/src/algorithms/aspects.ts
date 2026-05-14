import type { AspectMatch, AstrologyAspect, PlanetPosition } from '../core/types';

export function normalizeDegree(degree: number): number {
  return ((degree % 360) + 360) % 360;
}

export function angularSeparation(fromDegree: number, toDegree: number): number {
  const diff = Math.abs(normalizeDegree(fromDegree) - normalizeDegree(toDegree));
  return diff > 180 ? 360 - diff : diff;
}

export function matchAspect(
  from: PlanetPosition,
  to: PlanetPosition,
  aspects: readonly AstrologyAspect[],
  orb = 8,
): AspectMatch | null {
  const separation = angularSeparation(from.degree, to.degree);
  const candidates = aspects
    .map(aspect => ({
      aspect,
      orbDelta: Math.abs(separation - aspect.angle),
    }))
    .filter(item => item.orbDelta <= orb)
    .sort((a, b) => a.orbDelta - b.orbDelta);

  const best = candidates[0];
  if (!best) {
    return null;
  }

  return {
    from: { ...from, degree: normalizeDegree(from.degree) },
    to: { ...to, degree: normalizeDegree(to.degree) },
    aspect: best.aspect,
    separation,
    orbDelta: best.orbDelta,
  };
}

export function findAspectMatches(
  positions: readonly PlanetPosition[],
  aspects: readonly AstrologyAspect[],
  orb = 8,
): readonly AspectMatch[] {
  const matches: AspectMatch[] = [];
  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const match = matchAspect(positions[i], positions[j], aspects, orb);
      if (match) {
        matches.push(match);
      }
    }
  }
  return Object.freeze(matches);
}
