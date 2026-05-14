/**
 * 凯尔特十字牌阵插件（10张牌）
 */
import type { ISpreadPlugin } from '../ISpreadPlugin';
import type { TarotCard, TarotInterpretation, SpreadPosition } from '../../core/types';
import { SpreadType, ArcanaType, Orientation, type Element } from '../../core/enums';

export class CelticCrossPlugin implements ISpreadPlugin {
  readonly spreadType = SpreadType.CELTIC_CROSS;
  readonly positions: readonly SpreadPosition[] = [
    { name: '1.现状核心', description: '当前问题的核心本质' },
    { name: '2.阻碍助力', description: '横跨于问题之上的障碍或助力' },
    { name: '3.根源基础', description: '问题的深层根源与过往基础' },
    { name: '4.近期过去', description: '刚刚过去的影响因素' },
    { name: '5.目标理想', description: '心中的目标或理想结局' },
    { name: '6.近期未来', description: '不久将来的发展趋势' },
    { name: '7.自我态度', description: '问卜者自身的态度与定位' },
    { name: '8.外部环境', description: '周围环境与他人的影响' },
    { name: '9.希望恐惧', description: '内心的希望或恐惧' },
    { name: '10.最终结果', description: '综合所有因素后的最终结果' },
  ];

  interpret(
    cards: ReadonlyArray<{ readonly card: TarotCard; readonly orientation: Orientation; readonly positionName: string }>,
  ): Partial<TarotInterpretation> {
    const majorCount = cards.filter(c => c.card.arcanaType === ArcanaType.MAJOR).length;
    const uprightCount = cards.filter(c => c.orientation === Orientation.UPRIGHT).length;

    const parts: string[] = [];
    parts.push(`凯尔特十字牌阵（10张牌解读）`);

    const core = cards[0];
    parts.push(`核心问题：${core.card.name}（${core.orientation}）`);

    const outcome = cards[9];
    parts.push(`最终结果：${outcome.card.name}（${outcome.orientation}）`);

    const uprightRatio = uprightCount / cards.length;
    if (uprightRatio >= 0.7) {parts.push('整体正位为主，形势明朗');}
    else if (uprightRatio <= 0.3) {parts.push('逆位较多，需谨慎应对');}
    else {parts.push('正逆位均衡，有转圜余地');}

    if (majorCount >= 3) {parts.push(`含${majorCount}张大阿卡纳，涉及人生重要主题`);}

    return {
      spreadName: SpreadType.CELTIC_CROSS,
      summary: parts.join('；'),
      dominantElement: this._getDomElement(cards),
      majorArcanaCount: majorCount,
      uprightCount,
      reversedCount: cards.length - uprightCount,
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
