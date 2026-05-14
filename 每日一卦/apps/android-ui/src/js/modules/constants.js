/**
 * 全局常量配置
 */

/** Unicode 卦符基址 U+4DC0 (䷀ = 乾卦) */
export const HEXAGRAM_UNICODE_BASE = 0x4DC0;

/** 八卦数据 */
export const TRIGRAMS = Object.freeze({
  "乾": { name: "乾", sym: "☰", el: "金", dir: "西北", nat: "天", attr: "健" },
  "兑": { name: "兑", sym: "☱", el: "金", dir: "西",   nat: "泽", attr: "悦" },
  "离": { name: "离", sym: "☲", el: "火", dir: "南",   nat: "火", attr: "丽" },
  "震": { name: "震", sym: "☳", el: "木", dir: "东",   nat: "雷", attr: "动" },
  "巽": { name: "巽", sym: "☴", el: "木", dir: "东南", nat: "风", attr: "入" },
  "坎": { name: "坎", sym: "☵", el: "水", dir: "北",   nat: "水", attr: "陷" },
  "艮": { name: "艮", sym: "☶", el: "土", dir: "东北", nat: "山", attr: "止" },
  "坤": { name: "坤", sym: "☷", el: "土", dir: "西南", nat: "地", attr: "顺" },
});

/** 八卦方位排列（后天八卦） */
export const TRIGRAM_POSITIONS = Object.freeze([
  { trigram: "坎", sym: "☵", dir: "北",   angle: 0   },
  { trigram: "艮", sym: "☶", dir: "东北", angle: 45  },
  { trigram: "震", sym: "☳", dir: "东",   angle: 90  },
  { trigram: "巽", sym: "☴", dir: "东南", angle: 135 },
  { trigram: "离", sym: "☲", dir: "南",   angle: 180 },
  { trigram: "坤", sym: "☷", dir: "西南", angle: 225 },
  { trigram: "兑", sym: "☱", dir: "西",   angle: 270 },
  { trigram: "乾", sym: "☰", dir: "西北", angle: 315 },
]);

/** 五行颜色 */
export const ELEMENT_COLORS = Object.freeze({
  "金": "#F4C542", "木": "#4CAF50",
  "水": "#2196F3", "火": "#F44336", "土": "#8D6E63"
});

/** 方位 → 角度映射 (北=0°, 顺时针) */
export const DIRECTION_ANGLE = Object.freeze({
  "北": 0, "东北": 45, "东": 90, "东南": 135,
  "南": 180, "西南": 225, "西": 270, "西北": 315
});

/** 星期标签 */
export const DAY_LABELS = Object.freeze(['周日','周一','周二','周三','周四','周五','周六']);
