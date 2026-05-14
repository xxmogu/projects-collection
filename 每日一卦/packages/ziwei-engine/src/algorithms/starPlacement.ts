import type {
  ZiweiAuxiliaryPlacement,
  ZiweiAuxiliaryStar,
  ZiweiInput,
  ZiweiSihua,
  ZiweiSihuaAssignment,
  ZiweiStar,
  ZiweiStarPlacement,
} from '../core/types';
import { dayOfYear, getHourBranchIndex, getYearStemBranch } from './palaceCalculator';

function palaceIndex(seed: number): number {
  return ((seed % 12) + 12) % 12;
}

export function placeMajorStars(
  stars: readonly ZiweiStar[],
  input: ZiweiInput,
): readonly ZiweiStarPlacement[] {
  const stemBranch = getYearStemBranch(input.year);
  const daySeed = dayOfYear(input.year, input.month, input.day);
  const hourBranch = getHourBranchIndex(input.hour);
  const base = stemBranch.stemIndex * 2 + stemBranch.branchIndex + daySeed + hourBranch;

  return Object.freeze(stars.map((star, index) => ({
    star,
    palaceIndex: palaceIndex(base + index * 5),
  })));
}

export function placeAuxiliaryStars(
  stars: readonly ZiweiAuxiliaryStar[],
  input: ZiweiInput,
): readonly ZiweiAuxiliaryPlacement[] {
  const daySeed = dayOfYear(input.year, input.month, input.day);
  const hourBranch = getHourBranchIndex(input.hour);
  return Object.freeze(stars.map((star, index) => ({
    star,
    palaceIndex: palaceIndex(daySeed + hourBranch * 3 + index * 4),
  })));
}

function targetStarFromRule(rules: string, stem: string, transformationName: string): string | null {
  const rule = rules.split(/[、,，]/).map(item => item.trim()).find(item => item.startsWith(`${stem}干`));
  if (!rule) {
    return null;
  }
  return rule.replace(`${stem}干`, '').replace(transformationName, '').trim() || null;
}

export function assignSihua(
  sihua: readonly ZiweiSihua[],
  placements: readonly ZiweiStarPlacement[],
  yearStem: string,
): readonly ZiweiSihuaAssignment[] {
  return Object.freeze(sihua.map((transformation): ZiweiSihuaAssignment => {
    const targetStarName = targetStarFromRule(
      transformation.tianganRules,
      yearStem,
      transformation.name,
    ) ?? '';
    const placement = placements.find(item => item.star.name === targetStarName);
    return {
      transformation,
      targetStarName,
      palaceIndex: placement?.palaceIndex ?? null,
    };
  }));
}
