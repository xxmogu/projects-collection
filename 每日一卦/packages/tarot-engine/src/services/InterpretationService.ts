/**
 * 解读服务 — InterpretationService
 *
 * 组合算法层函数，生成完整的牌阵解读。
 */
import type { DrawnCard, TarotInterpretation } from '../core/types';
import type { SpreadType } from '../core/enums';
import { getDominantElement, countArcanaTypes, generateSummary } from '../algorithms/interpretation';

export class InterpretationService {
  /** 生成完整解读 */
  interpret(spreadType: SpreadType, cards: readonly DrawnCard[]): TarotInterpretation {
    const counts = countArcanaTypes(cards);
    const dominantElement = getDominantElement(cards);
    const summary = generateSummary(cards, dominantElement);

    return {
      spreadName: spreadType,
      summary,
      positions: cards.map(d => ({
        name: d.positionName,
        card: d.card.name,
        orientation: d.orientation,
        meaning: d.meaning,
        element: d.card.element,
        keywords: [...d.card.keywords],
      })),
      dominantElement,
      majorArcanaCount: counts.major,
      uprightCount: counts.upright,
      reversedCount: counts.reversed,
    };
  }
}
