/**
 * 生辰八字命理计算引擎 — Bazi Engine
 *
 * 基于《三命通会》《渊海子平》等权威命理典籍，
 * 提供准确的八字命盘计算与多层级解读。
 */

export { BaziEngine } from './BaziEngine';

// 算法层
export { calculatePillars } from './algorithms/pillarCalculator';
export { getShishen } from './algorithms/relationAnalyzer';
export { countWuxing, analyzeWuxing } from './algorithms/wuxingAnalyzer';
export { calculateShensha } from './algorithms/shenshaCalculator';
export { calculateDayun, calculateQiyunAge } from './algorithms/dayunCalculator';
export { detectPattern } from './algorithms/patternDetector';

// 服务层
export { BaziInterpreter } from './services/BaziInterpreter';
export { BasicInterpreter } from './services/BasicInterpreter';
export { ProfessionalInterpreter } from './services/ProfessionalInterpreter';

// 数据层
export { initializeBaziData, getBaziData, resetBaziData } from './core/baziDataLoader';

// 类型与枚举
export type { BaziResult, BaziInput, Pillar, Shishen, DayunStep } from './core/types';
export type { PatternResult } from './algorithms/patternDetector';
export { YinYang, WuxingElement, Gender, CalendarType } from './core/enums';

// 插件接口
export type { IInterpretationStyle } from './plugins/IInterpretationStyle';
