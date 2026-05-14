/**
 * tarot-engine 测试共享数据
 */
import type { TarotCard } from '../src/core/types';
import { ArcanaType, Element, SuitType } from '../src/core/enums';
import type { Planet } from '../src/core/types';

/** 最小测试卡片 */
export const TEST_CARD: TarotCard = Object.freeze({
  index: 0,
  name: '愚者',
  nameEn: 'The Fool',
  arcanaType: ArcanaType.MAJOR,
  suit: null,
  number: null,
  element: Element.AIR,
  planet: '天王星',
  keywords: ['开始', '冒险'],
  uprightMeaning: '新的开始，冒险，天真',
  reversedMeaning: '鲁莽，轻率，不计后果',
  lifeAreas: {},
});

/** 第二张测试卡片 */
export const TEST_CARD_2: TarotCard = Object.freeze({
  index: 1,
  name: '魔术师',
  nameEn: 'The Magician',
  arcanaType: ArcanaType.MAJOR,
  suit: null,
  number: null,
  element: Element.AIR,
  planet: '水星',
  keywords: ['创造', '技能'],
  uprightMeaning: '创造力，技能，自信',
  reversedMeaning: '欺骗，滥用技能',
  lifeAreas: {},
});

/** 第三张测试卡片（火元素） */
export const TEST_CARD_3: TarotCard = Object.freeze({
  index: 10,
  name: '命运之轮',
  nameEn: 'Wheel of Fortune',
  arcanaType: ArcanaType.MAJOR,
  suit: null,
  number: null,
  element: Element.FIRE,
  planet: '木星',
  keywords: ['转折', '命运'],
  uprightMeaning: '命运转折，幸运',
  reversedMeaning: '厄运，失控',
  lifeAreas: {},
});

/** 小阿卡纳测试卡片 */
export const TEST_MINOR_CARD: TarotCard = Object.freeze({
  index: 22,
  name: '王牌',
  nameEn: 'Ace of Wands',
  arcanaType: ArcanaType.MINOR,
  suit: '权杖' as SuitType,
  number: 1,
  element: Element.FIRE,
  planet: '' as Planet,
  keywords: ['权杖', '王牌'],
  uprightMeaning: '新行动，创造力',
  reversedMeaning: '延误，缺乏动力',
  lifeAreas: {},
});

/** 简单测试牌组 */
export const TEST_DECK: readonly TarotCard[] = Object.freeze([
  TEST_CARD, TEST_CARD_2, TEST_CARD_3, TEST_MINOR_CARD,
]);

export default TEST_CARD;
