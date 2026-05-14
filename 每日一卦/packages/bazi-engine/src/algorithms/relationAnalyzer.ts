/**
 * 十神关系推导算法
 * 以日干为中心，推导各天干的十神关系
 */
import type { Shishen } from '../core/types';
import { WuxingElement } from '../core/enums';
import { TIANGAN_WUXING, TIANGAN_YINYANG } from '../core/data';

/**
 * 根据日干与目标天干的关系确定十神
 * 十神规则（以日干为"我"）：
 * - 同五行、同阴阳 → 比肩
 * - 同五行、异阴阳 → 劫财
 * - 我生、同阴阳 → 食神  (target = 我生的)
 * - 我生、异阴阳 → 伤官
 * - 生我、同阴阳 → 偏印  (target = 生我的)
 * - 生我、异阴阳 → 正印
 * - 克我、同阴阳 → 七杀  (target = 克我的)
 * - 克我、异阴阳 → 正官
 * - 我克、同阴阳 → 偏财  (target = 我克的)
 * - 我克、异阴阳 → 正财
 */
export function getShishen(dayGan: string, targetGan: string): Shishen {
  const myElement = TIANGAN_WUXING[dayGan];
  const targetElement = TIANGAN_WUXING[targetGan];
  const myYinyang = TIANGAN_YINYANG[dayGan];
  const targetYinyang = TIANGAN_YINYANG[targetGan];
  const sameYinyang = myYinyang === targetYinyang;

  // 五行生克链
  const shengMap: Record<WuxingElement, WuxingElement> = {
    [WuxingElement.WOOD]: WuxingElement.WATER,
    [WuxingElement.FIRE]: WuxingElement.WOOD,
    [WuxingElement.EARTH]: WuxingElement.FIRE,
    [WuxingElement.METAL]: WuxingElement.EARTH,
    [WuxingElement.WATER]: WuxingElement.METAL,
  };
  const keMap: Record<WuxingElement, WuxingElement> = {
    [WuxingElement.WOOD]: WuxingElement.METAL,
    [WuxingElement.FIRE]: WuxingElement.WATER,
    [WuxingElement.EARTH]: WuxingElement.WOOD,
    [WuxingElement.METAL]: WuxingElement.FIRE,
    [WuxingElement.WATER]: WuxingElement.EARTH,
  };

  // 反向：我生、我克
  const woSheng: Record<WuxingElement, WuxingElement> = {} as Record<WuxingElement, WuxingElement>;
  const woKe: Record<WuxingElement, WuxingElement> = {} as Record<WuxingElement, WuxingElement>;
  for (const [k, v] of Object.entries(shengMap)) { woSheng[v as WuxingElement] = k as WuxingElement; }
  for (const [k, v] of Object.entries(keMap)) { woKe[v as WuxingElement] = k as WuxingElement; }

  if (myElement === targetElement) {
    return { name: sameYinyang ? '比肩' : '劫财', category: '同我', description: sameYinyang ? '同五行同阴阳' : '同五行异阴阳' };
  }
  if (targetElement === woSheng[myElement]) {
    return { name: sameYinyang ? '食神' : '伤官', category: '我生', description: sameYinyang ? '我生且同阴阳' : '我生且异阴阳' };
  }
  if (targetElement === shengMap[myElement]) {
    return { name: sameYinyang ? '偏印' : '正印', category: '生我', description: sameYinyang ? '生我且同阴阳' : '生我且异阴阳' };
  }
  if (targetElement === keMap[myElement]) {
    return { name: sameYinyang ? '七杀' : '正官', category: '克我', description: sameYinyang ? '克我且同阴阳' : '克我且异阴阳' };
  }
  if (targetElement === woKe[myElement]) {
    return { name: sameYinyang ? '偏财' : '正财', category: '我克', description: sameYinyang ? '我克且同阴阳' : '我克且异阴阳' };
  }
  return { name: '未知', category: '未知', description: '无法确定十神关系' };
}
