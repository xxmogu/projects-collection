/**
 * 洗牌算法 — Shuffle
 *
 * Fisher-Yates 洗牌和 seeded PRNG 纯函数。
 * 从 TarotDeck 提取，独立可测试。
 */

/** 创建基于种子的伪随机数生成器（LCG） */
export function createSeededRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (s >>> 0) / 0xFFFFFFFF;
  };
}

/** Fisher-Yates 洗牌 — 返回新数组，不修改原数组 */
export function fisherYatesShuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
