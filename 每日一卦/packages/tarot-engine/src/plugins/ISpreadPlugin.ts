import type { SpreadPosition, TarotCard, TarotInterpretation } from '../core/types';
import type { SpreadType, Orientation } from '../core/enums';

/** 牌阵扩展接口 */
export interface ISpreadPlugin {
  readonly spreadType: SpreadType;
  readonly positions: readonly SpreadPosition[];
  interpret(cards: ReadonlyArray<{
    readonly card: TarotCard;
    readonly orientation: Orientation;
    readonly positionName: string;
  }>): Partial<TarotInterpretation>;
}
