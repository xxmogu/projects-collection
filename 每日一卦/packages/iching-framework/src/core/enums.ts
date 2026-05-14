/**
 * 核心枚举定义
 * 最小原子数据单元，无外部依赖。
 */

/** 阴阳 */
export enum YinYang {
  YIN = 0,   // 阴爻 ⚋
  YANG = 1,  // 阳爻 ⚊
}

/** 五行 */
export enum Wuxing {
  JIN = '金',
  MU = '木',
  SHUI = '水',
  HUO = '火',
  TU = '土',
}

/** 八卦符号 */
export enum TrigramSymbol {
  QIAN = '☰',
  DUI = '☱',
  LI = '☲',
  ZHEN = '☳',
  XUN = '☴',
  KAN = '☵',
  GEN = '☶',
  KUN = '☷',
}

/** 起卦方法标识 */
export enum DivinationMethodType {
  TIME = 'time',
  NUMBER = 'number',
  RANDOM = 'random',
  DATE = 'date',
  MATERIAL = 'material',
  SOUND = 'sound',
  CHARACTER = 'character',
}

/** 体用生克关系 */
export enum WuxingRelation {
  BI_HE = '比和',       // 五行相同
  SHENG = '生',         // 体生用
  BEI_SHENG = '被生',   // 用生体
  KE = '克',            // 体克用
  BEI_KE = '被克',      // 用克体
}

/** 爻位名称 */
export enum LinePositionName {
  CHU = '初爻',
  ER = '二爻',
  SAN = '三爻',
  SI = '四爻',
  WU = '五爻',
  SHANG = '上爻',
}
