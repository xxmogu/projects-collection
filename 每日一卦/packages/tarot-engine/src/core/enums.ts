/** 阿卡纳类型 */
export enum ArcanaType {
  MAJOR = '大阿卡纳',
  MINOR = '小阿卡纳',
}

/** 牌组花色 */
export enum SuitType {
  WANDS = '权杖',
  CUPS = '圣杯',
  SWORDS = '宝剑',
  PENTACLES = '星币',
}

/** 元素 */
export enum Element {
  FIRE = '火',
  WATER = '水',
  AIR = '风',
  EARTH = '土',
}

/** 牌面朝向 */
export enum Orientation {
  UPRIGHT = '正位',
  REVERSED = '逆位',
}

/** 牌阵类型 */
export enum SpreadType {
  SINGLE = '单张牌阵',
  THREE_CARD = '三牌阵（过去-现在-未来）',
  CELTIC_CROSS = '凯尔特十字牌阵',
  HEXAGRAM = '六芒星牌阵',
  RELATIONSHIP = '关系牌阵',
  FIVE_CARD = '五牌阵',
}
