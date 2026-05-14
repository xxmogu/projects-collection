/**
 * tarot-engine 测试辅助函数
 */
import type { TarotCard, DrawnCard } from '../src/core/types';
import { ArcanaType, Element, Orientation } from '../src/core/enums';

/** 创建最小 DrawnCard */
export function makeTestDrawnCard(overrides?: Partial<DrawnCard>): DrawnCard {
  const card: TarotCard = {
    index: 0,
    name: '愚者',
    nameEn: 'The Fool',
    arcanaType: ArcanaType.MAJOR,
    suit: null,
    number: null,
    element: Element.AIR,
    planet: '天王星',
    keywords: ['开始'],
    uprightMeaning: '新的开始',
    reversedMeaning: '鲁莽',
    lifeAreas: {},
  };
  return {
    card,
    orientation: Orientation.UPRIGHT,
    positionName: '测试',
    meaning: '新的开始',
    display: '↑ 愚者 (The Fool) [正位]',
    ...overrides,
  };
}
