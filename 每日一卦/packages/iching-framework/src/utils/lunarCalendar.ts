/**
 * 农历计算工具原子
 *
 * 提供简化版农历年信息查询。
 * 完整农历转换建议使用 lunar-javascript 库。
 * 此处提供最小可用实现：生肖、干支年、地支。
 */

import { SHENGXIAO, TIANGAN, DIZHI } from '../core/trigramData';
import { Solar } from 'lunar-javascript';

/**
 * 获取农历年生肖
 * @param year 公历年
 */
export function getShengxiao(year: number): string {
  return SHENGXIAO[(year - 4) % 12];
}

/**
 * 获取干支年
 * @param year 公历年
 * @returns 如 "丙午年"
 */
export function getGanzhiYear(year: number): string {
  const gan = TIANGAN[(year - 4) % 10];
  const zhi = DIZHI[(year - 4) % 12];
  return `${gan}${zhi}年`;
}

/**
 * 获取年地支
 * @param year 公历年
 */
export function getDizhi(year: number): string {
  return DIZHI[(year - 4) % 12];
}

/**
 * 获取时辰地支
 * @param hour 小时 (0-23)
 */
export function getShichen(hour: number): { index: number; name: string } {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error(`Invalid hour: ${hour}. Expected an integer from 0 to 23.`);
  }

  const zeroBasedIndex = Math.floor((hour + 1) / 2) % 12;
  return {
    index: zeroBasedIndex + 1,
    name: `${DIZHI[zeroBasedIndex]}时`,
  };
}

/**
 * 计算农历日期信息摘要
 * @param dateStr YYYY-MM-DD
 */
export function getLunarInfo(dateStr: string): {
  shengxiao: string;
  ganzhi: string;
  dizhi: string;
} {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Invalid date format: ${dateStr}. Expected YYYY-MM-DD.`);
  }

  const [year, month, day] = dateStr.split('-').map((part) => Number.parseInt(part, 10));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth) {
    throw new Error(`Invalid date: ${dateStr}.`);
  }

  const lunar = Solar.fromYmdHms(year, month, day, 12, 0, 0).getLunar();
  const dizhi = lunar.getYearZhi();
  const dizhiIndex = DIZHI.indexOf(dizhi);

  return {
    shengxiao: SHENGXIAO[dizhiIndex],
    ganzhi: `${lunar.getYearInGanZhi()}年`,
    dizhi,
  };
}
