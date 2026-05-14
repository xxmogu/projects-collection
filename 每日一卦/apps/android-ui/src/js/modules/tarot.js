/**
 * 塔罗牌前端适配层
 *
 * 洗牌、抽牌、牌阵与牌义统一委托给 @yilan/tarot。
 */

import {
  ArcanaType,
  Orientation,
  SpreadType,
  TarotSpreadEngine,
  SingleCardPlugin,
  ThreeCardPlugin,
  CelticCrossPlugin,
} from '@yilan/tarot';

const SPREADS = Object.freeze([
  {
    id: 'single',
    spreadType: SpreadType.SINGLE,
    name: '单张牌',
    emoji: '🃏',
    count: 1,
    desc: '快速聚焦当前问题的核心指引',
    positions: [{ name: '核心', desc: '当前问题的核心指引' }],
  },
  {
    id: 'three',
    spreadType: SpreadType.THREE_CARD,
    name: '三张牌',
    emoji: '🎴',
    count: 3,
    desc: '过去、现在、未来的经典三牌阵',
    positions: [
      { name: '过去', desc: '过去的经历与影响' },
      { name: '现在', desc: '当前状况与核心问题' },
      { name: '未来', desc: '发展趋势与可能结果' },
    ],
  },
  {
    id: 'five',
    spreadType: SpreadType.FIVE_CARD,
    name: '五牌阵',
    emoji: '✦',
    count: 5,
    desc: '兼顾现状、隐藏因素、建议与结果',
    positions: [
      { name: '过去', desc: '已发生的事件及其影响' },
      { name: '现在', desc: '当前的状况与核心' },
      { name: '隐藏', desc: '未察觉的因素或潜在障碍' },
      { name: '建议', desc: '行动方向和应对策略' },
      { name: '结果', desc: '可能的发展结果' },
    ],
  },
  {
    id: 'relationship',
    spreadType: SpreadType.RELATIONSHIP,
    name: '关系牌阵',
    emoji: '💞',
    count: 5,
    desc: '适合分析感情、人际与合作关系',
    positions: [
      { name: '自己', desc: '问卜者自身状态与感受' },
      { name: '对方', desc: '对方的真实状态与感受' },
      { name: '关系现状', desc: '两人当前的关系本质' },
      { name: '阻碍', desc: '关系中存在的障碍与问题' },
      { name: '结果', desc: '关系的发展趋势' },
    ],
  },
  {
    id: 'celtic',
    spreadType: SpreadType.CELTIC_CROSS,
    name: '凯尔特十字',
    emoji: '✝️',
    count: 10,
    desc: '全面拆解复杂问题的经典牌阵',
    positions: [
      { name: '现状核心', desc: '当前问题的核心本质' },
      { name: '阻碍助力', desc: '横跨于问题之上的障碍或助力' },
      { name: '根源基础', desc: '问题的深层根源与过往基础' },
      { name: '近期过去', desc: '刚刚过去的影响因素' },
      { name: '目标理想', desc: '心中的目标或理想结局' },
      { name: '近期未来', desc: '不久将来的发展趋势' },
      { name: '自我态度', desc: '问卜者自身的态度与定位' },
      { name: '外部环境', desc: '周围环境与他人的影响' },
      { name: '希望恐惧', desc: '内心的希望或恐惧' },
      { name: '最终结果', desc: '综合所有因素后的最终结果' },
    ],
  },
]);

const QUICK_TOPICS = Object.freeze([
  { label: '感情', icon: '💞', keywords: ['感情', '爱情', '恋爱', '婚姻', '伴侣', '关系', '桃花'] },
  { label: '事业', icon: '💼', keywords: ['事业', '工作', '职业', '跳槽', '升职', '项目', '合作'] },
  { label: '财运', icon: '💰', keywords: ['财运', '财富', '赚钱', '收入', '投资', '生意', '资金'] },
  { label: '学业', icon: '📚', keywords: ['学业', '学习', '考试', '升学', '课程', '论文', '成绩'] },
]);

const QUICK_ANSWERS = Object.freeze([
  { answer: '可以顺势推进，但要保留调整空间。', category: 'positive' },
  { answer: '时机正在形成，先把关键准备补齐。', category: 'positive' },
  { answer: '暂时不宜急进，观察一轮变化再决定。', category: 'neutral' },
  { answer: '问题的核心不在结果，而在你愿意承担的代价。', category: 'neutral' },
  { answer: '目前阻力偏强，适合收缩风险、重新评估方向。', category: 'negative' },
  { answer: '先停下来修正判断，答案会在细节中变清楚。', category: 'negative' },
]);

const QUICK_META = Object.freeze({
  positive: { label: '顺势而行', icon: '🌤️' },
  negative: { label: '谨慎调整', icon: '🌙' },
  neutral: { label: '静观其变', icon: '🔮' },
});

export function getSpreads() {
  return SPREADS.map((spread) => ({
    ...spread,
    positions: spread.positions.map((position) => ({ ...position })),
  }));
}

export function getSpreadById(id) {
  return SPREADS.find((spread) => spread.id === id);
}

let _engine = null;

function getEngine() {
  if (!_engine) {
    _engine = new TarotSpreadEngine();
    _engine.registerPlugin(new SingleCardPlugin());
    _engine.registerPlugin(new ThreeCardPlugin());
    _engine.registerPlugin(new CelticCrossPlugin());
  }
  return _engine;
}

function resolveSpread(spreadIdOrCount) {
  if (typeof spreadIdOrCount === 'string') {
    return getSpreadById(spreadIdOrCount) || SPREADS[0];
  }
  return SPREADS.find((spread) => spread.count === spreadIdOrCount) || SPREADS[0];
}

function adaptDrawnCard(drawn, index, reading, spread) {
  const position = drawn.positionName || spread.positions[index]?.name || `第${index + 1}张`;
  const interpretation = reading.interpretation.positions[index];
  return {
    cardNum: drawn.card.index,
    isMajor: drawn.card.arcanaType === ArcanaType.MAJOR,
    isReversed: drawn.orientation === Orientation.REVERSED,
    name: drawn.card.name,
    category: drawn.card.arcanaType,
    position,
    keywords: [...drawn.card.keywords],
    element: drawn.card.element,
    meaning: interpretation?.meaning || drawn.meaning,
    advice: reading.interpretation.summary,
  };
}

export function shuffleDraw(spreadIdOrCount) {
  const spread = resolveSpread(spreadIdOrCount);
  const reading = getEngine().performSpread(spread.spreadType);
  return reading.cards.map((drawn, index) => adaptDrawnCard(drawn, index, reading, spread));
}

export function getCardInterpretation(card, question = '') {
  const questionText = String(question || '').trim();
  const keywordText = Array.isArray(card.keywords) && card.keywords.length > 0
    ? `关键词：${card.keywords.slice(0, 3).join('、')}。`
    : '';
  const questionPrefix = questionText ? `围绕“${questionText}”，` : '';
  return {
    meaning: card.meaning || '牌面提示你回到问题本身，重新确认真正的关注点。',
    advice: `${questionPrefix}${card.advice || keywordText || '保持觉察，顺着当下最清楚的线索行动。'}`,
  };
}

function getQuickQuestionTopic(question = '') {
  const normalized = String(question).trim();
  return QUICK_TOPICS.find((topic) => topic.keywords.some((keyword) => normalized.includes(keyword))) ||
    { label: '综合', icon: '🔮' };
}

function hashQuestion(question) {
  return String(question).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

export function generateQuickAnswer(question) {
  const normalized = String(question || '').trim();
  const topic = getQuickQuestionTopic(normalized);

  if (!normalized) {
    return {
      answer: '请先输入你的问题。',
      category: 'neutral',
      advice: '问题越具体，得到的指引越清晰。',
      meaning: '请先输入你的问题。',
      detail: '问题越具体，得到的指引越清晰。',
      icon: topic.icon,
      tag: `${topic.label} · 未提问`,
    };
  }

  const selected = QUICK_ANSWERS[hashQuestion(normalized) % QUICK_ANSWERS.length];
  const meta = QUICK_META[selected.category] || QUICK_META.neutral;
  return {
    answer: selected.answer,
    category: selected.category,
    advice: `从${topic.label}角度看，先处理最具体、最可验证的一步。`,
    meaning: selected.answer,
    detail: `从${topic.label}角度看，先处理最具体、最可验证的一步。`,
    icon: topic.icon || meta.icon,
    tag: `${topic.label} · ${meta.label}`,
  };
}
