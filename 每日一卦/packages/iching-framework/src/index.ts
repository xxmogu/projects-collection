/**
 * I Ching Framework — 周易·每日一卦 原子编程框架
 *
 * 主入口文件，导出框架的所有公共 API。
 *
 * 设计哲学：
 * - 每个模块是独立的"原子"组件，职责单一
 * - 所有状态通过 Atom 系统管理，可追踪可预测
 * - 插件通过 Registry 注册，支持运行时动态扩展
 * - 算法为纯函数，输入/输出由类型契约约束
 * - 零运行时依赖（仅 TypeScript 标准库）
 *
 * 分层架构：
 *   integration/  集成适配层 (Python ↔ TS 桥接)
 *   plugins/      接口契约层
 *   registry/     组件注册层
 *   atoms/        状态管理层
 *   services/     业务逻辑层
 *   algorithms/   纯算法层
 *   core/         数据与类型层
 *   utils/        工具函数层
 *
 * @packageDocumentation
 */

// ============================================================
// Core: 类型定义 + 枚举 + 数据
// ============================================================
export * from './core/enums';
export * from './core/types';
export { TRIGRAM_MAP, XIANTIAN_NUMBER_TO_NAME, NAME_TO_XIANTIAN_NUMBER,
         WUXING_GENERATE, WUXING_RESTRICT, DIZHI, TIANGAN, SHENGXIAO,
         getTrigramByNumber, getTrigramByBinary, analyzeWuxingRelation,
         DIZHI_TO_TRIGRAM } from './core/trigramData';
export {
  HEXAGRAM_MAP, HEXAGRAM_BINARY_MAP, HEXAGRAM_TRIGRAM_MAP, HEXAGRAM_NAME_MAP,
  initializeHexagramData, initializeFromJsonFile, initializeFromObject,
  getHexagram, getHexagramByBinary, getHexagramByTrigrams,
  getHexagramByName, listAllHexagrams, getHexagramCount, isInitialized,
  YONG_JIU_TEXT, YONG_JIU_CN, YONG_LIU_TEXT, YONG_LIU_CN,
} from './core/hexagramData';

// ============================================================
// Atoms: 状态管理系统
// ============================================================
export { Atom, DerivedAtom } from './atoms/Atom';
export { AtomStore } from './atoms/AtomStore';
export {
  AtomKeys, registerDomainAtoms,
  createDailyResultAtom, createDailyReadingAtom,
  createCurrentDateAtom, createFavoritesAtom,
  createNotificationSettingsAtom, createThemeAtom,
  createDataInitializedAtom, createHexagramCacheAtom,
} from './atoms/domainAtoms';
export type { NotificationSettings } from './atoms/domainAtoms';

// ============================================================
// Algorithms: 纯算法函数
// ============================================================
export {
  determineDailyHexagram, determineDateRangeHexagrams,
  verifyFullCoverage, predictNextOccurrence,
  calculateMeihuaTimeNumbers, getEarthlyBranchNumber,
  getHourBranch, moduloOneBased,
  daysBetween, DEFAULT_DAILY_HOUR, DEFAULT_EPOCH,
} from './algorithms/dailyAlgorithm';
export type { DailyCalendarType, MeihuaTimeInput, MeihuaTimeNumbers } from './algorithms/dailyAlgorithm';
export {
  flipYinYang, buildChangedHexagram,
  buildMutualHexagram, buildReversedHexagram,
  buildOppositeHexagram, buildDivinationResult,
} from './algorithms/hexagramBuilder';
export {
  divineByTime, divineByNumbers,
  divineRandom, divineByDate,
} from './algorithms/divinationMethods';

// ============================================================
// Plugins: 可扩展接口契约
// ============================================================
export type { IDivinationMethod } from './plugins/IDivinationMethod';
export type { IInterpretationPlugin } from './plugins/IInterpretationPlugin';
export type { IStorageBackend } from './plugins/IStorageBackend';

// ============================================================
// Registry: 组件注册中心
// ============================================================
export { ComponentRegistry } from './registry/ComponentRegistry';
export { MethodRegistry } from './registry/MethodRegistry';
export { PluginRegistry } from './registry/PluginRegistry';

// ============================================================
// Services: 业务服务层
// ============================================================
export { HexagramService } from './services/HexagramService';
export { InterpretationService } from './services/InterpretationService';
export { DailyService } from './services/DailyService';
export { DivinationService } from './services/DivinationService';
export {
  NotificationService, DEFAULT_TEMPLATE,
} from './services/NotificationService';
export type { IPushChannel, NotificationTemplate } from './services/NotificationService';

// 内部引用（bootstrap 函数使用）
import { HexagramService as _HexagramService } from './services/HexagramService';
import { InterpretationService as _InterpretationService } from './services/InterpretationService';
import { DailyService as _DailyService } from './services/DailyService';
import { DivinationService as _DivinationService } from './services/DivinationService';
import { initializeHexagramData } from './core/hexagramData';
import { registerDomainAtoms } from './atoms/domainAtoms';

// ============================================================
// Utils: 工具函数
// ============================================================
export {
  getShengxiao, getGanzhiYear, getDizhi,
  getShichen, getLunarInfo,
} from './utils/lunarCalendar';
export {
  validateHexagramIndex, validateDateString,
  validateHexagramName, validatePassword,
  validateEmail, validateAll,
} from './utils/validation';

// ============================================================
// Integration: 集成适配层 (Python engine ↔ TS framework 桥接)
// ============================================================
export {
  divineByDateSHA256, divineByTimeBridge, divineByNumbersBridge,
  computeDateHashBytes, hexagramIndexFromHash, changingLineFromHash,
  verifyEquivalence, verifyEquivalenceBatch,
} from './integration/engineBridge';
export {
  trigramFromJson, hexagramFromJson, lineFromJson,
  changingLineFromJson, divinationResultFromJson,
  trigramToJson, hexagramToJson,
  divinationResultToJson, hexagramReadingToJson,
  resultHexagramEquals, generateComparisonSummary,
} from './integration/dataAdapter';
export {
  getLinesForHexagram,
  YONG_JIU, YONG_LIU,
} from './integration/hexagramDataLoader';
export type {
  TrigramJson, HexagramJson, LineJson,
  ChangingLineJson, DivinationResultJson,
  HexagramReadingJson, LineReadingJson,
} from './integration/dataAdapter';

// ============================================================
// Quick-start helper: 一键初始化框架
// ============================================================

/**
 * 快速初始化 I Ching 框架
 *
 * 加载卦象数据 + 注册领域原子 + 返回核心服务实例。
 * 应用启动时调用一次即可。
 *
 * @param jsonData — zhouyi_64_hexagrams.json 的 hexagrams 数组
 * @returns 核心服务对象
 *
 * @example
 * ```typescript
 * import data from './zhouyi_64_hexagrams.json';
 * import { bootstrap } from 'iching-framework';
 *
 * const { hexagramService, dailyService, divinationService } = bootstrap(data.hexagrams);
 *
 * // 获取今日卦象
 * const todayResult = dailyService.getToday();
 * console.log(todayResult.originalHexagram.nameCN);
 * ```
 */
export function bootstrap(
  rawHexagrams: Array<{
    index: number; name: string; pinyin: string; name_cn: string;
    upper_trigram: string; lower_trigram: string; binary: string;
    judgment: string; judgment_cn: string;
    image: string; image_cn: string;
    attribute: string; element: string; direction: string;
  }>
): {
  hexagramService: _HexagramService;
  dailyService: _DailyService;
  divinationService: _DivinationService;
  interpretationService: _InterpretationService;
} {
  // 初始化数据
  initializeHexagramData(rawHexagrams);

  // 注册领域原子
  registerDomainAtoms();

  // 创建核心服务
  const hexagramService = new _HexagramService();
  const interpretationService = new _InterpretationService();
  const dailyService = new _DailyService(interpretationService);
  const divinationService = new _DivinationService(interpretationService);

  return {
    hexagramService,
    dailyService,
    divinationService,
    interpretationService,
  };
}
