import { EARTHLY_BRANCHES, HEAVENLY_STEMS, ZODIAC_ANIMALS } from '../core/constants';

export interface StemBranch {
  readonly stem: string;
  readonly branch: string;
  readonly stemIndex: number;
  readonly branchIndex: number;
  readonly zodiac: string;
}

function normalizeIndex(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

export function validateDateParts(year: number, month: number, day: number): void {
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid = date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;

  if (!valid) {
    throw new Error('Invalid Gregorian date.');
  }
}

export function getYearStemBranch(year: number): StemBranch {
  const stemIndex = normalizeIndex(year - 4, HEAVENLY_STEMS.length);
  const branchIndex = normalizeIndex(year - 4, EARTHLY_BRANCHES.length);
  return {
    stem: HEAVENLY_STEMS[stemIndex],
    branch: EARTHLY_BRANCHES[branchIndex],
    stemIndex,
    branchIndex,
    zodiac: ZODIAC_ANIMALS[branchIndex],
  };
}

export function getHourBranchIndex(hour: number): number {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('Hour must be an integer between 0 and 23.');
  }
  return Math.floor(((hour + 1) % 24) / 2);
}

export function dayOfYear(year: number, month: number, day: number): number {
  validateDateParts(year, month, day);
  const current = Date.UTC(year, month - 1, day);
  const start = Date.UTC(year, 0, 0);
  return Math.floor((current - start) / 86_400_000);
}

export function calculateMingPalaceIndex(month: number, hour: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Month must be an integer between 1 and 12.');
  }
  return normalizeIndex(2 + month - 1 - getHourBranchIndex(hour), 12);
}

export function calculateBodyPalaceIndex(month: number, hour: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('Month must be an integer between 1 and 12.');
  }
  return normalizeIndex(2 + month - 1 + getHourBranchIndex(hour), 12);
}

export function earthlyBranchForPalace(mingPalaceIndex: number, palaceIndex: number): string {
  return EARTHLY_BRANCHES[normalizeIndex(mingPalaceIndex + palaceIndex, 12)];
}
