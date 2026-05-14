/**
 * 三张牌牌阵插件（过去-现在-未来）
 */
import type { ISpreadPlugin } from '../ISpreadPlugin';
import type { TarotCard, TarotInterpretation, SpreadPosition } from '../../core/types';
import { SpreadType, Orientation, type Element } from '../../core/enums';

export class ThreeCardPlugin implements ISpreadPlugin {
  readonly spreadType = SpreadType.THREE_CARD;
  readonly positions: readonly SpreadPosition[] = [
    { name: '过去', description: '过去的经历和影响因素' },
    { name: '现在', description: '当前的状况和核心问题' },
    { name: '未来', description: '未来的发展趋势和可能结果' },
  ];

  interpret(
    cards: ReadonlyArray<{ readonly card: TarotCard; readonly orientation: Orientation; readonly positionName: string }>,
  ): Partial<TarotInterpretation> {
    const [past, present, future] = cards;
    return {
      spreadName: SpreadType.THREE_CARD,
      summary: `过去「${past.card.name}」${past.orientation} → 现在「${present.card.name}」${present.orientation} → 未来「${future.card.name}」${future.orientation}`,
      dominantElement: this._getDomElement(cards),
    };
  }

  private _getDomElement(
    cards: ReadonlyArray<{ readonly card: TarotCard; readonly orientation: Orientation; readonly positionName: string }>,
  ): Element | '无' {
    const el = new Map<string, number>();
    for (const c of cards) { el.set(c.card.element, (el.get(c.card.element) ?? 0) + 1); }
    let max = 0, dom: Element | '无' = '无';
    for (const [k, v] of el) { if (v > max) { max = v; dom = k as Element; } }
    return dom;
  }
}
