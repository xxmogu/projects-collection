import type { AstrologyHouse, AstrologyPlanet, ZodiacSign } from '../core/types';

interface SignRange {
  readonly name: string;
  readonly start: number;
  readonly end: number;
}

const SIGN_RANGES: readonly SignRange[] = Object.freeze([
  { name: '白羊座', start: 321, end: 419 },
  { name: '金牛座', start: 420, end: 520 },
  { name: '双子座', start: 521, end: 621 },
  { name: '巨蟹座', start: 622, end: 722 },
  { name: '狮子座', start: 723, end: 822 },
  { name: '处女座', start: 823, end: 922 },
  { name: '天秤座', start: 923, end: 1023 },
  { name: '天蝎座', start: 1024, end: 1122 },
  { name: '射手座', start: 1123, end: 1221 },
  { name: '摩羯座', start: 1222, end: 119 },
  { name: '水瓶座', start: 120, end: 218 },
  { name: '双鱼座', start: 219, end: 320 },
]);

function monthDayKey(month: number, day: number): number {
  return month * 100 + day;
}

export function validateMonthDay(month: number, day: number): void {
  const date = new Date(Date.UTC(2024, month - 1, day));
  const valid = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  if (!valid) {
    throw new Error('Invalid month/day.');
  }
}

export function getSunSign(
  month: number,
  day: number,
  signs: readonly ZodiacSign[],
): ZodiacSign {
  validateMonthDay(month, day);
  const key = monthDayKey(month, day);
  const range = SIGN_RANGES.find(item =>
    item.start <= item.end
      ? key >= item.start && key <= item.end
      : key >= item.start || key <= item.end,
  );

  const sign = signs.find(item => item.name === range?.name);
  if (!sign) {
    throw new Error('Sun sign data is missing.');
  }
  return sign;
}

export function findRulingPlanet(
  sign: ZodiacSign,
  planets: readonly AstrologyPlanet[],
): AstrologyPlanet | null {
  return planets.find(planet => planet.name === sign.rulingPlanet) ?? null;
}

export function findNaturalHouse(
  sign: ZodiacSign,
  houses: readonly AstrologyHouse[],
): AstrologyHouse | null {
  return houses.find(house => house.naturalSign === sign.name || house.name === sign.house) ?? null;
}
