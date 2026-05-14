/**
 * 四柱计算核心算法
 * 年柱（立春为界）、月柱（节气月建+五虎遁）、日柱（儒略日转换）、时柱（五鼠遁）
 */
import type { Pillar } from '../core/types';
import { WuxingElement } from '../core/enums';
import {
  TIANGAN, TIANGAN_WUXING, TIANGAN_YINYANG,
  DIZHI, DIZHI_WUXING, DIZHI_YINYANG, DIZHI_HIDDEN_STEMS,
  GANZHI_INDEX, NAYIN_WUXING, HOUR_TO_DIZHI,
  JIEQI_APPROX, JIE_TO_MONTH_DIZHI,
} from '../core/data';

function createPillar(gan: string, zhi: string): Pillar {
  const key = `${gan}${zhi}`;
  const idx = GANZHI_INDEX[key];
  return {
    gan,
    zhi,
    ganWuxing: TIANGAN_WUXING[gan],
    zhiWuxing: DIZHI_WUXING[zhi],
    nayin: NAYIN_WUXING[idx] ?? WuxingElement.EARTH,
    hiddenStems: DIZHI_HIDDEN_STEMS[zhi] ?? [],
    ganzhi: key,
    ganYinyang: TIANGAN_YINYANG[gan],
    zhiYinyang: DIZHI_YINYANG[zhi],
  };
}

/** 公历日期转儒略日（Fliegel & Van Flandern 算法） */
export function gregorianToJD(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

/** 日柱计算：儒略日→干支 */
export function getDayGanzhi(year: number, month: number, day: number): [string, string] {
  const jd = gregorianToJD(year, month, day);
  const baseJd = gregorianToJD(1900, 1, 1);
  const diff = Math.floor(jd - baseJd);
  const idx = ((diff + 10) % 60 + 60) % 60; // 1900-01-01 = 甲戌日, 索引10
  return [TIANGAN[idx % 10], DIZHI[idx % 12]];
}

/** 年柱计算（以立春为界，由调用方传入 yearAdjust） */
export function getYearGanzhi(year: number, yearAdjust: number): [string, string] {
  const effectiveYear = year + yearAdjust;
  const base = effectiveYear - 4;
  const ganIdx = ((base % 10) + 10) % 10;
  const zhiIdx = ((base % 12) + 12) % 12;
  return [TIANGAN[ganIdx], DIZHI[zhiIdx]];
}

/** 获取当前节气区间，返回 (月柱地支, 年柱调整) */
export function getCurrentJieqi(month: number, day: number): [string, number] {
  let prevJie: string | null = null;
  let currentJie: string | null = null;

  for (const j of JIEQI_APPROX) {
    if (j.month < month || (j.month === month && j.day <= day)) {
      if (j.isJie) {prevJie = j.name;}
    }
    if (j.month > month || (j.month === month && j.day >= day)) {
      if (j.isJie && currentJie === null) {currentJie = j.name;}
      break;
    }
  }

  if (prevJie === null) {
    return ['丑', -1]; // 1月初到小寒前，属前一年丑月
  }

  const monthZhi = JIE_TO_MONTH_DIZHI[prevJie] ?? '丑';
  const yearAdjust = (prevJie === '小寒' || prevJie === '大寒') ? -1 : 0;
  return [monthZhi, yearAdjust];
}

/** 月柱计算（五虎遁年起月法） */
export function getMonthGanzhi(yearGan: string, monthZhi: string): [string, string] {
  const yearGanIdx = TIANGAN.indexOf(yearGan);
  const yinGanMap: Record<number, number> = {
    0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0,
  };
  const yinGanIdx = yinGanMap[yearGanIdx] ?? 2;
  const monthZhiIdx = DIZHI.indexOf(monthZhi);
  const yinZhiIdx = DIZHI.indexOf('寅');
  const offset = ((monthZhiIdx - yinZhiIdx) % 12 + 12) % 12;
  const ganIdx = (yinGanIdx + offset) % 10;
  return [TIANGAN[ganIdx], monthZhi];
}

/** 时柱计算（五鼠遁日起时法） */
export function getHourGanzhi(dayGan: string, hour: number): [string, string] {
  const hourZhi = HOUR_TO_DIZHI[hour] ?? '子';
  const dayGanIdx = TIANGAN.indexOf(dayGan);
  const ziGanMap: Record<number, number> = {
    0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8,
  };
  const ziGanIdx = ziGanMap[dayGanIdx] ?? 0;
  const hourZhiIdx = DIZHI.indexOf(hourZhi);
  const ziZhiIdx = DIZHI.indexOf('子');
  const offset = ((hourZhiIdx - ziZhiIdx) % 12 + 12) % 12;
  const ganIdx = (ziGanIdx + offset) % 10;
  return [TIANGAN[ganIdx], hourZhi];
}

/** 完整四柱计算 */
export function calculatePillars(year: number, month: number, day: number, hour: number):
  [Pillar, Pillar, Pillar, Pillar] {
  // 月柱（节气）— 同时获取年柱调整量
  const [monthZhi, yearAdjust] = getCurrentJieqi(month, day);

  // 年柱（以立春为界）
  const [yearGan, yearZhi] = getYearGanzhi(year, yearAdjust);
  const yearPillar = createPillar(yearGan, yearZhi);

  // 月柱
  const [monthGan] = getMonthGanzhi(yearGan, monthZhi);
  const monthPillar = createPillar(monthGan, monthZhi);

  // 日柱
  const [dayGan, dayZhi] = getDayGanzhi(year, month, day);
  const dayPillar = createPillar(dayGan, dayZhi);

  // 时柱
  const [hourGan, hourZhi] = getHourGanzhi(dayGan, hour);
  const hourPillar = createPillar(hourGan, hourZhi);

  return [yearPillar, monthPillar, dayPillar, hourPillar];
}
