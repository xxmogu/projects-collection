/**
 * Integration Layer — 集成适配层入口
 *
 * 本模块实现 Python iching_engine 与 TypeScript iching-framework
 * 之间的桥接集成，确保两个系统行为一致。
 *
 * 导出：
 * - 数据格式适配器 (Python ↔ TS JSON 序列化)
 * - 引擎桥接器 (SHA-256 算法实现，与 Python 等价)
 * - 爻辞数据加载器
 */

// ---- 数据格式适配器 ----
export type {
  TrigramJson, HexagramJson, LineJson,
  ChangingLineJson, DivinationResultJson,
  HexagramReadingJson, LineReadingJson,
} from './dataAdapter';
export {
  trigramFromJson, hexagramFromJson, lineFromJson,
  changingLineFromJson, divinationResultFromJson,
  trigramToJson, hexagramToJson,
  divinationResultToJson, hexagramReadingToJson,
  resultHexagramEquals, generateComparisonSummary,
} from './dataAdapter';

// ---- 引擎桥接层 ----
export {
  divineByDateSHA256, divineByTimeBridge, divineByNumbersBridge,
  computeDateHashBytes, hexagramIndexFromHash, changingLineFromHash,
  verifyEquivalence, verifyEquivalenceBatch,
} from './engineBridge';

// ---- 爻辞数据加载器 ----
export {
  getLinesForHexagram,
  YONG_JIU, YONG_LIU,
} from './hexagramDataLoader';
