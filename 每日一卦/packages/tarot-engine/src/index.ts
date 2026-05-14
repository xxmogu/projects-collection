/**
 * 塔罗牌占卜引擎 — Tarot Engine
 *
 * 基于 Rider-Waite-Smith 塔罗体系，
 * 提供78张完整牌组、多种经典牌阵、正逆位判定。
 */

export { TarotDeck } from './TarotDeck';
export { TarotSpreadEngine } from './TarotSpreadEngine';

// 算法层
export { createSeededRng, fisherYatesShuffle } from './algorithms/shuffle';
export { drawCards, determineOrientation, makeDrawnCard } from './algorithms/drawCards';
export { getDominantElement, countArcanaTypes, generateSummary } from './algorithms/interpretation';

// 服务层
export { SpreadRegistry } from './services/SpreadRegistry';
export { InterpretationService } from './services/InterpretationService';

// 牌阵插件
export { SingleCardPlugin } from './plugins/implementations/SingleCardPlugin';
export { ThreeCardPlugin } from './plugins/implementations/ThreeCardPlugin';
export { CelticCrossPlugin } from './plugins/implementations/CelticCrossPlugin';

// 验证工具
export { validateTarotCard, validateSpreadConfig } from './utils/validation';

// 类型与枚举
export type { TarotCard, DrawnCard, TarotSpread, TarotInterpretation, SpreadPosition } from './core/types';
export type { Planet } from './core/types';
export { ArcanaType, SuitType, Element, Orientation, SpreadType } from './core/enums';
export {
  MAJOR_ARCANA_DATA, MINOR_ARCANA_SUITS, MINOR_NUMBER_MEANINGS, COURT_CARD_MEANINGS,
} from './core/data';

// 插件接口
export type { ISpreadPlugin } from './plugins/ISpreadPlugin';
