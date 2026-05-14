/**
 * 每日卦象确定算法原子
 *
 * 每日一卦使用梅花易数「年月日时起卦」：
 * - 年取农历年地支数，子=1、丑=2 ... 亥=12
 * - 月、日取农历月日
 * - 时取时辰地支数
 * - 上卦 = (年支数 + 月数 + 日数) mod 8
 * - 下卦 = (年支数 + 月数 + 日数 + 时支数) mod 8
 * - 动爻 = (年支数 + 月数 + 日数 + 时支数) mod 6
 */

import { Solar } from 'lunar-javascript';
import type { DailyAlgorithmInput, DailyAlgorithmOutput } from '../core/types';
import { DIZHI, getTrigramByNumber } from '../core/trigramData';

/** 保留旧 API 所需的默认纪元日，仅用于 daysBetween / 元数据兼容。 */
export const DEFAULT_EPOCH = '2024-01-01';

/** 每日一卦固定按早上 8 点起卦，保证同一天结果稳定。 */
export const DEFAULT_DAILY_HOUR = 8;

export type DailyCalendarType = 'lunar';

export interface MeihuaTimeInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
}

export interface MeihuaTimeNumbers {
  readonly solarYear: number;
  readonly solarMonth: number;
  readonly solarDay: number;
  readonly hour: number;
  readonly lunarYear: number;
  readonly lunarMonth: number;
  readonly lunarDay: number;
  readonly isLeapMonth: boolean;
  readonly lunarText: string;
  readonly yearBranch: string;
  readonly yearBranchNumber: number;
  readonly hourBranch: string;
  readonly hourBranchNumber: number;
  readonly upperTrigramNumber: number;
  readonly lowerTrigramNumber: number;
  readonly upperTrigramName: string;
  readonly lowerTrigramName: string;
  readonly movingLine: number;
  readonly sumWithoutHour: number;
  readonly sumWithHour: number;
  readonly hexagramIndex: number;
  readonly calendar: DailyCalendarType;
  readonly method: 'meihua-time';
}

const KING_WEN_BINARY_TO_INDEX: Readonly<Record<string, number>> = Object.freeze({
  '111111': 1,
  '000000': 2,
  '010001': 3,
  '100010': 4,
  '010111': 5,
  '111010': 6,
  '000010': 7,
  '010000': 8,
  '110111': 9,
  '111011': 10,
  '000111': 11,
  '111000': 12,
  '111101': 13,
  '101111': 14,
  '000100': 15,
  '001000': 16,
  '011001': 17,
  '100110': 18,
  '000011': 19,
  '110000': 20,
  '101001': 21,
  '100101': 22,
  '100000': 23,
  '000001': 24,
  '111001': 25,
  '100111': 26,
  '100001': 27,
  '011110': 28,
  '010010': 29,
  '101101': 30,
  '011100': 31,
  '001110': 32,
  '111100': 33,
  '001111': 34,
  '101000': 35,
  '000101': 36,
  '110101': 37,
  '101011': 38,
  '010100': 39,
  '001010': 40,
  '100011': 41,
  '110001': 42,
  '011111': 43,
  '111110': 44,
  '011000': 45,
  '000110': 46,
  '011010': 47,
  '010110': 48,
  '011101': 49,
  '101110': 50,
  '001001': 51,
  '100100': 52,
  '110100': 53,
  '001011': 54,
  '001101': 55,
  '101100': 56,
  '110110': 57,
  '011011': 58,
  '110010': 59,
  '010011': 60,
  '110011': 61,
  '001100': 62,
  '010101': 63,
  '101010': 64,
});

/** 计算两个日期之间的天数差（UTC 日期，不受本地时区影响）。 */
export function daysBetween(dateA: string, dateB: string): number {
  const a = parseDateParts(dateA);
  const b = parseDateParts(dateB);
  const aMs = Date.UTC(a.year, a.month - 1, a.day);
  const bMs = Date.UTC(b.year, b.month - 1, b.day);
  return Math.floor((bMs - aMs) / 86400_000);
}

/** 一基取模：余 0 时归到 modulus。 */
export function moduloOneBased(value: number, modulus: number): number {
  const remainder = value % modulus;
  return remainder === 0 ? modulus : remainder;
}

/** 根据地支名称获取传统序数，子=1、丑=2 ... 亥=12。 */
export function getEarthlyBranchNumber(branch: string): number {
  const index = DIZHI.indexOf(branch);
  if (index < 0) {
    throw new Error(`Unknown earthly branch: ${branch}`);
  }
  return index + 1;
}

/** 根据 0-23 点获取时辰地支。 */
export function getHourBranch(hour: number): { readonly name: string; readonly number: number } {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error(`Invalid hour: ${hour}. Expected an integer from 0 to 23.`);
  }

  const zeroBasedIndex = Math.floor((hour + 1) / 2) % 12;
  return {
    name: DIZHI[zeroBasedIndex],
    number: zeroBasedIndex + 1,
  };
}

/** 计算梅花易数年月日时起卦的全部中间数。 */
export function calculateMeihuaTimeNumbers(input: MeihuaTimeInput): MeihuaTimeNumbers {
  validateDateParts(input.year, input.month, input.day);
  if (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23) {
    throw new Error(`Invalid hour: ${input.hour}. Expected an integer from 0 to 23.`);
  }

  const lunar = Solar
    .fromYmdHms(input.year, input.month, input.day, input.hour, 0, 0)
    .getLunar();
  const rawLunarMonth = lunar.getMonth();
  const lunarMonth = Math.abs(rawLunarMonth);
  const lunarDay = lunar.getDay();
  const yearBranch = lunar.getYearZhi();
  const yearBranchNumber = getEarthlyBranchNumber(yearBranch);
  const hourBranch = getHourBranch(input.hour);

  const sumWithoutHour = yearBranchNumber + lunarMonth + lunarDay;
  const sumWithHour = sumWithoutHour + hourBranch.number;
  const upperTrigramNumber = moduloOneBased(sumWithoutHour, 8);
  const lowerTrigramNumber = moduloOneBased(sumWithHour, 8);
  const movingLine = moduloOneBased(sumWithHour, 6);

  const upperTrigram = getTrigramByNumber(upperTrigramNumber);
  const lowerTrigram = getTrigramByNumber(lowerTrigramNumber);
  if (!upperTrigram || !lowerTrigram) {
    throw new Error(
      `Failed to resolve trigrams: upper=${upperTrigramNumber}, lower=${lowerTrigramNumber}`
    );
  }

  const binary = upperTrigram.binary + lowerTrigram.binary;
  const hexagramIndex = KING_WEN_BINARY_TO_INDEX[binary];
  if (!hexagramIndex) {
    throw new Error(`Failed to resolve King Wen hexagram index: binary=${binary}`);
  }

  return Object.freeze({
    solarYear: input.year,
    solarMonth: input.month,
    solarDay: input.day,
    hour: input.hour,
    lunarYear: lunar.getYear(),
    lunarMonth,
    lunarDay,
    isLeapMonth: rawLunarMonth < 0,
    lunarText: lunar.toString(),
    yearBranch,
    yearBranchNumber,
    hourBranch: hourBranch.name,
    hourBranchNumber: hourBranch.number,
    upperTrigramNumber,
    lowerTrigramNumber,
    upperTrigramName: upperTrigram.name,
    lowerTrigramName: lowerTrigram.name,
    movingLine,
    sumWithoutHour,
    sumWithHour,
    hexagramIndex,
    calendar: 'lunar',
    method: 'meihua-time',
  });
}

/**
 * 确定每日卦象。
 *
 * 输入公历日期 YYYY-MM-DD，内部转换为农历日期后按梅花易数年月日时起卦。
 * 默认 hour=8，保证“每日一卦”在同一公历日内稳定。
 */
export function determineDailyHexagram(
  input: DailyAlgorithmInput
): DailyAlgorithmOutput {
  const { dateStr, hour = DEFAULT_DAILY_HOUR } = input;
  const parts = parseDateParts(dateStr);
  const numbers = calculateMeihuaTimeNumbers({ ...parts, hour });

  return {
    hexagramIndex: numbers.hexagramIndex,
    daysSinceEpoch: daysBetween(DEFAULT_EPOCH, dateStr),
    date: dateStr,
    hour,
    calendar: numbers.calendar,
    method: numbers.method,
    lunarYear: numbers.lunarYear,
    lunarMonth: numbers.lunarMonth,
    lunarDay: numbers.lunarDay,
    isLeapMonth: numbers.isLeapMonth,
    lunarText: numbers.lunarText,
    yearBranch: numbers.yearBranch,
    yearBranchNumber: numbers.yearBranchNumber,
    hourBranch: numbers.hourBranch,
    hourBranchNumber: numbers.hourBranchNumber,
    upperTrigramNumber: numbers.upperTrigramNumber,
    lowerTrigramNumber: numbers.lowerTrigramNumber,
    upperTrigramName: numbers.upperTrigramName,
    lowerTrigramName: numbers.lowerTrigramName,
    movingLine: numbers.movingLine,
    sumWithoutHour: numbers.sumWithoutHour,
    sumWithHour: numbers.sumWithHour,
  };
}

/** 批量计算日期范围内的每日卦象。 */
export function determineDateRangeHexagrams(
  startDate: string,
  endDate: string
): DailyAlgorithmOutput[] {
  const start = parseDateParts(startDate);
  const end = parseDateParts(endDate);
  const startMs = Date.UTC(start.year, start.month - 1, start.day);
  const endMs = Date.UTC(end.year, end.month - 1, end.day);
  const results: DailyAlgorithmOutput[] = [];

  for (let currentMs = startMs; currentMs <= endMs; currentMs += 86400_000) {
    const dateStr = new Date(currentMs).toISOString().slice(0, 10);
    results.push(determineDailyHexagram({ dateStr }));
  }

  return results;
}

/** 统计指定日期范围内出现了多少个不同卦。 */
export function verifyFullCoverage(
  startDate: string,
  endDate: string
): { covered: number; total: number; isComplete: boolean } {
  const results = determineDateRangeHexagrams(startDate, endDate);
  const seen = new Set(results.map((r) => r.hexagramIndex));
  return {
    covered: seen.size,
    total: 64,
    isComplete: seen.size === 64,
  };
}

/** 预测指定日期之后同一卦下一次出现的日期。 */
export function predictNextOccurrence(
  hexagramIndex: number,
  fromDate: string
): string {
  if (!Number.isInteger(hexagramIndex) || hexagramIndex < 1 || hexagramIndex > 64) {
    return fromDate;
  }

  const from = parseDateParts(fromDate);
  const fromMs = Date.UTC(from.year, from.month - 1, from.day);
  const maxLookaheadDays = 3660;

  for (let offset = 1; offset <= maxLookaheadDays; offset++) {
    const dateStr = new Date(fromMs + offset * 86400_000).toISOString().slice(0, 10);
    if (determineDailyHexagram({ dateStr }).hexagramIndex === hexagramIndex) {
      return dateStr;
    }
  }

  return fromDate;
}

function parseDateParts(dateStr: string): { readonly year: number; readonly month: number; readonly day: number } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Invalid date format: ${dateStr}. Expected YYYY-MM-DD.`);
  }

  const [year, month, day] = dateStr.split('-').map((part) => Number.parseInt(part, 10));
  validateDateParts(year, month, day);
  return { year, month, day };
}

function validateDateParts(year: number, month: number, day: number): void {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new Error(`Invalid date parts: ${year}-${month}-${day}.`);
  }
  if (month < 1 || month > 12) {
    throw new Error(`Invalid date month: ${month}.`);
  }
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < 1 || day > daysInMonth) {
    throw new Error(`Invalid date day: ${day}.`);
  }
}
