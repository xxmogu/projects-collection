/**
 * 起卦方法原子集
 *
 * 实现多种传统起卦方式，每种方法都是一个独立的纯函数。
 * 输入各自参数 → 输出卦象序号 + 变爻位 + 起卦元数据。
 *
 * 涵盖：时间起卦、数字起卦、随机起卦、日期起卦
 */

import type { TimeDivinationInput, NumberDivinationInput, DivinationResult } from '../core/types';
import { DivinationMethodType } from '../core/enums';
import { getTrigramByNumber } from '../core/trigramData';
import { getHexagramByTrigrams, HEXAGRAM_BINARY_MAP, HEXAGRAM_MAP } from '../core/hexagramData';
import { buildDivinationResult } from './hexagramBuilder';
import { calculateMeihuaTimeNumbers, determineDailyHexagram } from './dailyAlgorithm';

// ============================================================
// 时间起卦法（梅花易数核心方法）
// ============================================================

/**
 * 时间起卦法
 *
 * 算法：
 * - 公历年月日时先转换为农历年月日 + 时辰
 * - 上卦数 = (年支数 + 农历月 + 农历日) % 8
 * - 下卦数 = (年支数 + 农历月 + 农历日 + 时支数) % 8
 * - 动爻   = (年支数 + 农历月 + 农历日 + 时支数) % 6
 */
export function divineByTime(
  dt?: TimeDivinationInput
): DivinationResult {
  const now = new Date();
  const year = dt?.year ?? now.getFullYear();
  const month = dt?.month ?? now.getMonth() + 1;
  const day = dt?.day ?? now.getDate();
  const hour = dt?.hour ?? now.getHours();

  const numbers = calculateMeihuaTimeNumbers({ year, month, day, hour });
  const upperNum = numbers.upperTrigramNumber;
  const lowerNum = numbers.lowerTrigramNumber;
  const movingNum = numbers.movingLine;

  const upperTrigram = getTrigramByNumber(upperNum);
  const lowerTrigram = getTrigramByNumber(lowerNum);

  if (!upperTrigram || !lowerTrigram) {
    throw new Error(`时间起卦失败: upper=${upperNum} lower=${lowerNum}`);
  }

  const hexagram = getHexagramByTrigrams(lowerTrigram.name, upperTrigram.name);
  if (!hexagram) {
    throw new Error(
      `未找到卦象: 上${upperTrigram.name}下${lowerTrigram.name}`
    );
  }

  return buildDivinationResult({
    hexagram,
    changingPositions: [movingNum],
    method: DivinationMethodType.TIME,
    seedInfo: Object.freeze({
      method: numbers.method,
      calendar: numbers.calendar,
      solarYear: year,
      solarMonth: month,
      solarDay: day,
      hour,
      lunarYear: numbers.lunarYear,
      lunarMonth: numbers.lunarMonth,
      lunarDay: numbers.lunarDay,
      isLeapMonth: numbers.isLeapMonth,
      lunarText: numbers.lunarText,
      yearBranch: numbers.yearBranch,
      yearBranchNumber: numbers.yearBranchNumber,
      hourBranch: numbers.hourBranch,
      hourBranchNumber: numbers.hourBranchNumber,
      upperNum,
      lowerNum,
      movingNum,
      sumWithoutHour: numbers.sumWithoutHour,
      sumWithHour: numbers.sumWithHour,
    }),
  });
}

// ============================================================
// 数字起卦法
// ============================================================

/**
 * 数字起卦法
 *
 * 三数：n1%8→上卦 n2%8→下卦 n3%6→动爻
 * 两数：n1%8→上卦 n2%8→下卦 (n1+n2)%6→动爻
 * 单数：n%8→上卦 n/8%8→下卦 n%6→动爻
 */
export function divineByNumbers(
  input: NumberDivinationInput
): DivinationResult {
  const { n1, n2, n3 } = input;

  let upperNum: number;
  let lowerNum: number;
  let movingNum: number;

  if (n2 === undefined && n3 === undefined) {
    upperNum = (n1 % 8) || 8;
    lowerNum = (Math.floor(n1 / 8) % 8) || 8;
    movingNum = (n1 % 6) || 6;
  } else if (n3 === undefined) {
    upperNum = (n1 % 8) || 8;
    lowerNum = (n2! % 8) || 8;
    movingNum = ((n1 + n2!) % 6) || 6;
  } else {
    upperNum = (n1 % 8) || 8;
    lowerNum = (n2! % 8) || 8;
    movingNum = (n3 % 6) || 6;
  }

  const upperTrigram = getTrigramByNumber(upperNum);
  const lowerTrigram = getTrigramByNumber(lowerNum);

  if (!upperTrigram || !lowerTrigram) {
    throw new Error(`数字起卦失败: upper=${upperNum} lower=${lowerNum}`);
  }

  const hexagram = getHexagramByTrigrams(lowerTrigram.name, upperTrigram.name);
  if (!hexagram) {
    throw new Error(`未找到卦象: 上${upperTrigram.name}下${lowerTrigram.name}`);
  }

  return buildDivinationResult({
    hexagram,
    changingPositions: [movingNum],
    method: DivinationMethodType.NUMBER,
    seedInfo: Object.freeze({
      n1,
      n2: n2 ?? null,
      n3: n3 ?? null,
      upperNum,
      lowerNum,
      movingNum,
    }),
  });
}

// ============================================================
// 随机起卦法
// ============================================================

/**
 * 随机起卦法
 *
 * 生成六爻随机二进制 → 查卦
 * 随机确定 0-3 个动爻
 */
export function divineRandom(
  seed?: number
): DivinationResult {
  const rng = seed !== undefined ? seededRandom(seed) : Math.random;

  const binaryArr: string[] = [];
  for (let i = 0; i < 6; i++) {
    binaryArr.push(rng() < 0.5 ? '0' : '1');
  }
  const binary = binaryArr.join('');

  const hexagram = HEXAGRAM_BINARY_MAP.get(binary);
  if (!hexagram) {
    throw new Error(`随机起卦失败: binary=${binary}`);
  }

  const numChanging = Math.floor(rng() * 4); // 0-3 个动爻
  const positions = [1, 2, 3, 4, 5, 6];
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  const changingPositions = positions.slice(0, numChanging).sort((a, b) => a - b);

  return buildDivinationResult({
    hexagram,
    changingPositions,
    method: DivinationMethodType.RANDOM,
    seedInfo: Object.freeze({ seed: seed ?? null, numChanging }),
  });
}

// ============================================================
// 日期起卦法（每日一卦专用）
// ============================================================

/**
 * 日期起卦法
 *
 * 每日一卦按固定 8 点做梅花易数年月日时起卦，
 * 保证同一天结果稳定，同时保留传统年月日时数。
 */
export function divineByDate(dateStr: string): DivinationResult {
  const daily = determineDailyHexagram({ dateStr });
  const hexagram = HEXAGRAM_MAP.get(daily.hexagramIndex);

  if (!hexagram) {
    throw new Error(`日期起卦失败: index=${daily.hexagramIndex}`);
  }

  return buildDivinationResult({
    hexagram,
    changingPositions: [daily.movingLine],
    method: DivinationMethodType.DATE,
    seedInfo: Object.freeze({
      date: daily.date,
      hour: daily.hour,
      method: daily.method,
      calendar: daily.calendar,
      lunarYear: daily.lunarYear,
      lunarMonth: daily.lunarMonth,
      lunarDay: daily.lunarDay,
      isLeapMonth: daily.isLeapMonth,
      lunarText: daily.lunarText,
      yearBranch: daily.yearBranch,
      yearBranchNumber: daily.yearBranchNumber,
      hourBranch: daily.hourBranch,
      hourBranchNumber: daily.hourBranchNumber,
      upperNum: daily.upperTrigramNumber,
      lowerNum: daily.lowerTrigramNumber,
      movingLine: daily.movingLine,
      sumWithoutHour: daily.sumWithoutHour,
      sumWithHour: daily.sumWithHour,
    }),
  });
}

// ============================================================
// 工具函数
// ============================================================

/**
 * 创建种子随机数生成器（线性同余）
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}
