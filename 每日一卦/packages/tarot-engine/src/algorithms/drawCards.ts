/**
 * 抽牌算法 — Draw Cards
 *
 * 从牌组中抽取卡牌并判定正逆位的纯函数。
 */
import { Orientation } from '../core/enums';
import type { TarotCard, DrawnCard } from '../core/types';

/** 抽牌结果 */
export interface DrawResult {
  readonly drawn: DrawnCard[];
  readonly remaining: TarotCard[];
}

/** 从牌组顶部抽取 count 张牌（不修改原数组） */
export function drawCards(
  deck: readonly TarotCard[],
  count: number,
  withOrientation: boolean,
  rng: () => number,
): DrawResult {
  if (count > deck.length) {
    throw new Error(`牌组不足：需要${count}张但只剩${deck.length}张`);
  }

  const drawn: DrawnCard[] = [];
  const remaining = [...deck];

  for (let i = 0; i < count; i++) {
    const card = remaining.shift()!;
    const orientation = determineOrientation(withOrientation, rng);
    drawn.push(makeDrawnCard(card, orientation, ''));
  }

  return { drawn, remaining };
}

/** 判定正逆位 */
export function determineOrientation(withOrientation: boolean, rng: () => number): Orientation {
  if (!withOrientation || rng() < 0.5) {return Orientation.UPRIGHT;}
  return Orientation.REVERSED;
}

/** 构造 DrawnCard */
export function makeDrawnCard(
  card: TarotCard,
  orientation: Orientation,
  positionName: string,
): DrawnCard {
  return {
    card,
    orientation,
    positionName,
    meaning: orientation === Orientation.UPRIGHT ? card.uprightMeaning : card.reversedMeaning,
    display: `${orientation === Orientation.UPRIGHT ? '↑' : '↓'} ${card.name} (${card.nameEn}) [${orientation}]`,
  };
}
