/**
 * 单张牌牌阵插件
 */
import type { ISpreadPlugin } from '../ISpreadPlugin';
import type { TarotCard, TarotInterpretation, SpreadPosition } from '../../core/types';
import { SpreadType, Orientation } from '../../core/enums';

export class SingleCardPlugin implements ISpreadPlugin {
  readonly spreadType = SpreadType.SINGLE;
  readonly positions: readonly SpreadPosition[] = [
    { name: '核心', description: '当前问题的核心指引' },
  ];

  interpret(
    cards: ReadonlyArray<{ readonly card: TarotCard; readonly orientation: Orientation; readonly positionName: string }>,
  ): Partial<TarotInterpretation> {
    const card = cards[0];
    return {
      spreadName: SpreadType.SINGLE,
      summary: `今日核心指引：${card.card.name}（${card.orientation}）。${card.card.uprightMeaning}`,
      dominantElement: card.card.element,
    };
  }
}
