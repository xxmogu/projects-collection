/**
 * 工具函数层 — 纯函数，零副作用
 */

import { determineDailyHexagram } from '@yilan/iching';
import { DAY_LABELS } from './constants.js';

/** 返回本地 YYYY-MM-DD 格式，零填充 */
export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 获取本地今日日期字符串 */
export function getTodayStr() {
  return formatDate(new Date());
}

/** 获取星期标签 */
export function getDayLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00Z');
  return DAY_LABELS[d.getUTCDay()];
}

/** 生成卦符 Unicode 字符 */
export function hexagramSymbol(index) {
  return String.fromCodePoint(0x4DC0 + index - 1);
}

/** 每日卦象传统起卦结果（梅花易数年月日时法） */
export function getDailyHexagram(dateStr) {
  return determineDailyHexagram({ dateStr });
}

/** 每日卦象卦序，保留旧调用兼容 */
export function getDailyHexagramIndex(dateStr) {
  return getDailyHexagram(dateStr).hexagramIndex;
}

/** 从 element 字符串提取主五行（如 "金/天" → "金"） */
export function primaryElement(el) {
  return (el || '').split('/')[0].trim();
}

/** 从 trigram 字符串提取卦名（如 "乾(天)" → "乾"） */
export function extractTrigramName(raw) {
  return (raw || '').split('(')[0].trim();
}
