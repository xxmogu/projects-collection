/**
 * 验证工具 — Validation
 *
 * 运行时数据完整性检查。
 */
import type { TarotCard } from '../core/types';

/** 验证塔罗牌数据完整性 */
export function validateTarotCard(card: unknown): card is TarotCard {
  if (!card || typeof card !== 'object') {return false;}
  const c = card as Record<string, unknown>;
  return (
    typeof c.index === 'number' &&
    typeof c.name === 'string' &&
    typeof c.nameEn === 'string' &&
    typeof c.arcanaType === 'string' &&
    typeof c.element === 'string' &&
    typeof c.uprightMeaning === 'string' &&
    typeof c.reversedMeaning === 'string' &&
    Array.isArray(c.keywords)
  );
}

/** 验证牌阵配置 */
export function validateSpreadConfig(cardCount: number, requiredCount: number): void {
  if (cardCount < requiredCount) {
    throw new Error(`牌组不足：需要${requiredCount}张但只剩${cardCount}张`);
  }
}
