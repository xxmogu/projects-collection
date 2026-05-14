/**
 * 塔罗牌组管理器
 * 78张牌初始化、洗牌、切牌、抽牌
 * 算法委托给 algorithms/ 纯函数
 */
import type { TarotCard, DrawnCard } from './core/types';
import { ArcanaType, Orientation, SuitType, Element } from './core/enums';
import type { Planet } from './core/types';
import { MAJOR_ARCANA_DATA, MINOR_ARCANA_SUITS, MINOR_NUMBER_MEANINGS, COURT_CARD_MEANINGS } from './core/data';
import { createSeededRng, fisherYatesShuffle } from './algorithms/shuffle';
import { makeDrawnCard } from './algorithms/drawCards';

export class TarotDeck {
  private _cards: TarotCard[] = [];
  private _rng: () => number;

  constructor(seed?: number) {
    this._rng = seed !== undefined ? createSeededRng(seed) : () => Math.random();
    this._buildDeck();
  }

  private _buildDeck(): void {
    this._cards = [];

    // 22张大阿卡纳
    for (const data of MAJOR_ARCANA_DATA) {
      this._cards.push({
        index: data.index,
        name: data.name,
        nameEn: data.nameEn,
        arcanaType: ArcanaType.MAJOR,
        suit: null,
        number: null,
        element: data.element as Element,
        planet: data.planet as Planet,
        keywords: [...data.keywords],
        uprightMeaning: data.upright,
        reversedMeaning: data.reversed,
        lifeAreas: { ...data.lifeAreas },
      });
    }

    // 56张小阿卡纳
    const suitNames = ['权杖', '圣杯', '宝剑', '星币'];
    for (const suit of suitNames) {
      const suitData = MINOR_ARCANA_SUITS[suit];
      for (let num = 1; num <= 10; num++) {
        const numData = MINOR_NUMBER_MEANINGS[num];
        const idx = 22 + suitNames.indexOf(suit) * 14 + (num - 1);
        this._cards.push({
          index: idx, name: numData.title,
          nameEn: `${num} of ${suitData.symbol}`,
          arcanaType: ArcanaType.MINOR, suit: suit as SuitType, number: num,
          element: suitData.element as Element, planet: '' as Planet,
          keywords: [suit, numData.title],
          uprightMeaning: `[${suitData.theme}] ${numData.upright}`,
          reversedMeaning: `[${suitData.theme}] ${numData.reversed}`,
          lifeAreas: {},
        });
      }
      const courtTitles = ['侍从', '骑士', '王后', '国王'];
      for (let ci = 0; ci < courtTitles.length; ci++) {
        const title = courtTitles[ci];
        const data = COURT_CARD_MEANINGS[title];
        const idx = 22 + suitNames.indexOf(suit) * 14 + 10 + ci;
        this._cards.push({
          index: idx, name: title,
          nameEn: `${title} of ${suitData.symbol}`,
          arcanaType: ArcanaType.MINOR, suit: suit as SuitType, number: 11 + ci,
          element: suitData.element as Element, planet: '' as Planet,
          keywords: [suit, title, data.type],
          uprightMeaning: `[${suit}·${suitData.theme}] ${data.upright}`,
          reversedMeaning: `[${suit}·${suitData.theme}] ${data.reversed}`,
          lifeAreas: {},
        });
      }
    }
  }

  get cards(): readonly TarotCard[] { return [...this._cards]; }
  get size(): number { return this._cards.length; }

  /** 洗牌 — 委托给 Fisher-Yates 纯函数 */
  shuffle(): void {
    this._cards = fisherYatesShuffle(this._cards, this._rng);
  }

  /** 切牌 */
  cut(position?: number): TarotCard[] {
    const pos = position ?? Math.floor(this._rng() * (this.size - 2)) + 1;
    this._cards = [...this._cards.slice(pos), ...this._cards.slice(0, pos)];
    return this._cards;
  }

  /** 抽牌 */
  draw(count: number = 1, withOrientation: boolean = true): DrawnCard[] {
    if (count > this._cards.length) {
      throw new Error(`牌组不足：需要${count}张但只剩${this._cards.length}张`);
    }
    const drawn: DrawnCard[] = [];
    for (let i = 0; i < count; i++) {
      const card = this._cards.shift()!;
      const orientation = (!withOrientation || this._rng() < 0.5)
        ? Orientation.UPRIGHT
        : Orientation.REVERSED;
      drawn.push(makeDrawnCard(card, orientation, ''));
    }
    return drawn;
  }

  /** 抽牌后放回（不消耗牌组） */
  drawWithReplacement(count: number = 1, withOrientation: boolean = true): DrawnCard[] {
    const drawn: DrawnCard[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(this._rng() * this._cards.length);
      const card = this._cards[idx];
      const orientation = (!withOrientation || this._rng() < 0.5)
        ? Orientation.UPRIGHT
        : Orientation.REVERSED;
      drawn.push(makeDrawnCard(card, orientation, ''));
    }
    return drawn;
  }

  /** 重置牌组 */
  reset(): void {
    this._cards = [];
    this._buildDeck();
  }
}
