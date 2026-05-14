/**
 * 解读算法 — Interpretation
 *
 * 从 TarotSpreadEngine 提取的解读逻辑纯函数。
 */
import { ArcanaType, Orientation, type Element } from '../core/enums';
import type { DrawnCard } from '../core/types';

/** 计算主导元素 */
export function getDominantElement(cards: readonly DrawnCard[]): Element | '无' {
  const elements = new Map<Element, number>();
  for (const d of cards) {
    elements.set(d.card.element, (elements.get(d.card.element) ?? 0) + 1);
  }
  let max = 0, dominant: Element | '无' = '无';
  for (const [el, count] of elements) {
    if (count > max) { max = count; dominant = el; }
  }
  return dominant;
}

/** 统计阿卡纳类型与朝向 */
export function countArcanaTypes(cards: readonly DrawnCard[]): {
  major: number; minor: number; upright: number; reversed: number;
} {
  let major = 0, upright = 0;
  for (const d of cards) {
    if (d.card.arcanaType === ArcanaType.MAJOR) {major++;}
    if (d.orientation === Orientation.UPRIGHT) {upright++;}
  }
  return {
    major,
    minor: cards.length - major,
    upright,
    reversed: cards.length - upright,
  };
}

/** 生成牌阵解读摘要 */
export function generateSummary(cards: readonly DrawnCard[], dominantElement: string): string {
  const parts: string[] = [];
  const counts = countArcanaTypes(cards);
  const total = cards.length;
  const uprightRatio = total > 0 ? counts.upright / total : 0;

  if (uprightRatio >= 0.7) {parts.push('整体牌面以正位为主，形势较为明朗有利');}
  else if (uprightRatio <= 0.3) {parts.push('逆位牌较多，当前可能面临较多挑战');}
  else {parts.push('正逆位分布均衡，局面虽有波折但可控');}

  if (counts.major >= 3) {parts.push(`大阿卡纳牌出现较多（${counts.major}张），涉及人生重要课题`);}

  parts.push(`牌阵主导元素为「${dominantElement}」`);

  // 关键牌检查
  const keyTips: string[] = [];
  for (const d of cards) {
    if (d.card.index === 0) {keyTips.push('有新的开始或冒险的契机');}
    if (d.card.index === 10) {keyTips.push('命运的转折正在发生');}
    if (d.card.index === 19) {keyTips.push('光明的结果为时不远');}
    if (d.card.index === 13) {keyTips.push('某个阶段即将结束，迎来转变');}
  }
  if (keyTips.length > 0) {
    parts.push('重要提示：' + keyTips.slice(0, 3).join('；'));
  }

  return parts.join('；');
}
