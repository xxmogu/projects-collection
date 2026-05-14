import type { ArcanaType, Orientation, SpreadType, SuitType, Element } from './enums';

/** 行星/星座类型 */
export type Planet =
  | '水星' | '金星' | '火星' | '木星' | '土星'
  | '天王星' | '海王星' | '冥王星'
  | '太阳' | '月亮'
  | '白羊座' | '金牛座' | '双子座' | '巨蟹座'
  | '狮子座' | '处女座' | '天秤座' | '天蝎座'
  | '射手座' | '摩羯座' | '水瓶座' | '双鱼座'
  | '';

/** 塔罗牌 */
export interface TarotCard {
  readonly index: number;
  readonly name: string;
  readonly nameEn: string;
  readonly arcanaType: ArcanaType;
  readonly suit: SuitType | null;
  readonly number: number | null;
  readonly element: Element;
  readonly planet: Planet;
  readonly keywords: readonly string[];
  readonly uprightMeaning: string;
  readonly reversedMeaning: string;
  readonly lifeAreas: Readonly<Record<string, string>>;
}

/** 抽到的牌（含朝向） */
export interface DrawnCard {
  readonly card: TarotCard;
  readonly orientation: Orientation;
  readonly positionName: string;
  readonly meaning: string;
  readonly display: string;
}

/** 牌阵位置定义 */
export interface SpreadPosition {
  readonly name: string;
  readonly description: string;
}

/** 牌阵结果 */
export interface TarotSpread {
  readonly spreadType: SpreadType;
  readonly cards: readonly DrawnCard[];
  readonly timestamp: string;
  readonly interpretation: TarotInterpretation;
}

/** 塔罗解读 */
export interface TarotInterpretation {
  readonly spreadName: string;
  readonly summary: string;
  readonly positions: ReadonlyArray<{
    readonly name: string;
    readonly card: string;
    readonly orientation: Orientation;
    readonly meaning: string;
    readonly element: Element;
    readonly keywords: readonly string[];
  }>;
  readonly dominantElement: Element | '无';
  readonly majorArcanaCount: number;
  readonly uprightCount: number;
  readonly reversedCount: number;
}
