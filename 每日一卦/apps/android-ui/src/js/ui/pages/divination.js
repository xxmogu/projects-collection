/**
 * 页面: 占卜中心及所有占卜功能
 * 从 ui.js 拆分: renderDivinationHub, renderBaziPage/Result, renderTarotPage/Reading,
 *                renderZiweiPage/Result, renderQuickAskPage/Answer, renderDivinationHistory
 */

import { state, addDivinationEntry } from '../../modules/state.js';
import { calculateBazi, WU_XING_COLORS } from '../../modules/bazi.js';
import { calculateZiwei } from '../../modules/ziwei.js';
import { getSpreads, shuffleDraw, getCardInterpretation, generateQuickAnswer } from '../../modules/tarot.js';
import { html, render } from '../safeDom.js';

const TYPE_LABELS = Object.freeze({
  bazi: '🏮 生辰八字',
  tarot: '🎴 塔罗牌',
  ziwei: '⭐ 紫薇斗数',
  quick: '❓ 诸事一问',
});

function hasDisplayText(value) {
  if (value === undefined || value === null) {return false;}
  const text = String(value).trim();
  return text.length > 0 && text !== 'undefined' && text !== 'null';
}

function firstText(values, fallback = '') {
  const found = values.find(value => hasDisplayText(value));
  return found === undefined ? fallback : String(found);
}

function escapeHtml(value, fallback = '') {
  return firstText([value], fallback);
}

function normalizeQuickAnswer(answer = {}) {
  const categoryLabel = {
    positive: '顺势而行',
    negative: '谨慎调整',
    neutral: '静观其变',
  };
  const categoryIcon = {
    positive: '🌤️',
    negative: '🌙',
    neutral: '🔮',
  };
  return {
    icon: firstText([answer.icon], categoryIcon[answer.category] || '🔮'),
    meaning: firstText([answer.meaning, answer.answer], '此事仍需静心观察。'),
    detail: firstText([answer.detail, answer.advice], '保持清明判断，顺势推进。'),
    tag: firstText([answer.tag], categoryLabel[answer.category] || '综合指引'),
  };
}

function formatGender(gender) {
  if (gender === 'male' || gender === '男') {return '男';}
  if (gender === 'female' || gender === '女') {return '女';}
  return firstText([gender], '未记录');
}

// ============================================================
// 占卜中心
// ============================================================

export function renderDivinationHub(container) {
  const menuItems = [
    { id: 'browse', icon: '䷀', title: '周易六十四卦', desc: '浏览64卦、搜索卦象、查看详解', color: '#B8402C' },
    { id: 'tarot', icon: '🎴', title: '塔罗牌占卜', desc: '多牌阵选择、牌面解读、深度分析', color: '#7B2D8E' },
    { id: 'bazi', icon: '🏮', title: '生辰八字', desc: '四柱排盘、五行分析、命理详解', color: '#C62828' },
    { id: 'ziwei', icon: '⭐', title: '紫薇斗数', desc: '星盘排布、十二宫解析、命格分析', color: '#6A1B9A' },
    { id: 'quick', icon: '❓', title: '诸事一问', desc: '随心发问，快速获得针对性指引', color: '#1565C0' },
  ];

  render(container, html`
    <div class="page page-divination-hub">
      <header class="page-header">
        <h1 class="header-title">占卜中心</h1>
        <p class="header-date">选择一种方式，探索命运的指引</p>
      </header>
      <div class="divination-menu">
        ${menuItems.map(item => html`
          <button class="divination-menu-item ripple" data-action="open-divination" data-type="${item.id}">
            <span class="menu-item-icon" style="background:${item.color}20;color:${item.color}">${item.icon}</span>
            <div class="menu-item-info">
              <strong>${item.title}</strong>
              <span>${item.desc}</span>
            </div>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        `)}
      </div>
      <div class="divination-recent" id="divination-recent">
        ${renderRecentDivination()}
      </div>
    </div>
  `);
}

function renderRecentDivination() {
  const recent = state.divinationHistory.slice(0, 3);
  if (recent.length === 0) {return '';}
  return html`
    <h3 class="section-label">最近占卜</h3>
    <div class="recent-list">
      ${recent.map((r, index) => html`
        <button class="recent-item ripple" type="button" data-action="open-div-history" data-index="${index}">
          <span class="recent-icon">${TYPE_LABELS[r.type] ? TYPE_LABELS[r.type].slice(0, 2) : '🔮'}</span>
          <div class="recent-info">
            <strong>${escapeHtml(TYPE_LABELS[r.type] || r.type)}</strong>
            <span>${escapeHtml(`${firstText([r.dateStr], '未记录日期')} ${firstText([r.timeStr], '')} · ${getHistorySummary(r)}`)}</span>
          </div>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      `)}
    </div>
  `;
}

// ============================================================
// 生辰八字
// ============================================================

export function renderBaziPage(container) {
  const today = new Date().toISOString().slice(0, 10);
  render(container, html`
    <div class="page page-bazi">
      <header class="page-header">
        <h1 class="header-title">🏮 生辰八字</h1>
        <p class="header-date">输入出生信息，生成命理详解</p>
      </header>
      <div class="bazi-form card-section">
        <div class="form-group">
          <label class="form-label" for="bazi-birthdate">出生日期</label>
          <input type="date" class="form-input" id="bazi-birthdate" value="${today}" max="${today}">
        </div>
        <div class="form-group">
          <label class="form-label" for="bazi-hour">出生时辰</label>
          <select class="form-input" id="bazi-hour">
            <option value="0">子时 (23:00-01:00)</option>
            <option value="1">丑时 (01:00-03:00)</option>
            <option value="3">寅时 (03:00-05:00)</option>
            <option value="5">卯时 (05:00-07:00)</option>
            <option value="7">辰时 (07:00-09:00)</option>
            <option value="9">巳时 (09:00-11:00)</option>
            <option value="11">午时 (11:00-13:00)</option>
            <option value="13">未时 (13:00-15:00)</option>
            <option value="15">申时 (15:00-17:00)</option>
            <option value="17">酉时 (17:00-19:00)</option>
            <option value="19">戌时 (19:00-21:00)</option>
            <option value="21">亥时 (21:00-23:00)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="bazi-gender">性别</label>
          <select class="form-input" id="bazi-gender">
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>
        <button class="btn-primary" style="width:100%;margin-top:8px" data-action="calc-bazi">开始排盘 ✨</button>
      </div>
    </div>
  `);
}

export function renderBaziResult(container, birthDate, birthHour, birthGender = 'male') {
  const result = calculateBazi(birthDate, birthHour, false, birthGender);
  addDivinationEntry('bazi', {
    birthDate, birthHour, gender: birthGender, summary: result.baziSummary, riGan: result.riGan, zodiac: result.zodiac,
  });

  const wxBars = Object.entries(result.wxCount)
    .sort((a, b) => b[1] - a[1])
    .map(([wx, count]) => {
      const pct = Math.min(100, count * 12.5);
      const color = WU_XING_COLORS[wx] || '#888';
      return html`<div class="wx-bar-item">
          <span class="wx-bar-label">${wx}</span>
          <div class="wx-bar-track"><div class="wx-bar-fill" style="width:${pct}%;background:${color}"></div></div>
          <span class="wx-bar-count">${count}</span>
        </div>`;
    });

  render(container, html`
    <div class="page page-bazi">
      <header class="page-header">
        <h1 class="header-title">🏮 生辰八字</h1>
        <p class="header-date">${result.baziSummary.slice(0, 30)}...</p>
      </header>
      <div class="bazi-pillars">
        ${result.pillars.map((p) => html`
          <div class="pillar-card ${p.name === '日柱' ? 'pillar-ri' : ''}">
            <div class="pillar-name">${p.name}</div>
            <div class="pillar-chars">
              <span class="pillar-gan" style="color:${WU_XING_COLORS[p.ganWx]}">${p.gan}</span>
              <span class="pillar-zhi" style="color:${WU_XING_COLORS[p.zhiWx]}">${p.zhi}</span>
            </div>
            <div class="pillar-meta"><span>${p.ganWx}${p.ganYy}</span><span>${p.shiShen}</span></div>
          </div>
        `)}
      </div>
      <div class="card-section">
        <h3 class="section-title">🎯 命理概要</h3>
        <p class="bazi-summary">${result.baziSummary}</p>
        <div class="bazi-highlights">
          <div class="highlight-chip"><span class="highlight-emoji">🐲</span><span>生肖属${result.zodiac}</span></div>
          <div class="highlight-chip"><span class="highlight-emoji">☀️</span><span>日主${result.riGan}(${result.riWx})</span></div>
          <div class="highlight-chip"><span class="highlight-emoji">💪</span><span>${result.strongestWx}最旺</span></div>
        </div>
      </div>
      <div class="card-section">
        <h3 class="section-title">🌿 五行分布</h3>
        <div class="wx-bars">${wxBars}</div>
      </div>
      <div class="card-section">
        <h3 class="section-title">💡 命理建议</h3>
        <p class="bazi-advice">${result.advice}</p>
      </div>
      <div class="card-section">
        <h3 class="section-title">💑 婚姻感情</h3>
        <p class="bazi-advice">${result.marriageAdvice}</p>
      </div>
      <div class="card-section">
        <h3 class="section-title">📋 四柱详解</h3>
        <div class="pillar-detail-list">
          ${result.pillars.map((p) => html`
            <div class="pillar-detail-item">
              <div class="pd-header"><strong class="pd-name">${p.name}</strong><span class="pd-chars">${p.gan}${p.zhi}</span></div>
              <div class="pd-info">
                <span>天干${p.gan}：${p.ganWx}${p.ganYy} · ${p.shiShen}</span>
                <span>地支${p.zhi}：${p.zhiWx}${p.zhiYy} · 藏干 ${(p.cangGan || []).join('、')}</span>
              </div>
            </div>
          `)}
        </div>
      </div>
      <button class="btn-primary" style="width:100%;margin-top:8px" data-action="nav" data-page="divination">返回占卜中心</button>
    </div>
  `);
}

// ============================================================
// 塔罗牌
// ============================================================

export function renderTarotPage(container) {
  const spreads = getSpreads();

  render(container, html`
    <div class="page page-tarot">
      <header class="page-header">
        <h1 class="header-title">🎴 塔罗牌占卜</h1>
        <p class="header-date">在心中默念问题，选择牌阵开始占卜</p>
      </header>
      <div class="card-section" id="tarot-setup">
        <div class="form-group">
          <label class="form-label" for="tarot-question">你想问的问题（可选）</label>
          <input type="text" class="form-input" id="tarot-question" placeholder="例如：我最近的运势如何？" maxlength="100">
        </div>
        <h3 class="section-label">选择牌阵</h3>
        <div class="spread-list">
          ${spreads.map((s) => html`
            <button class="spread-card ripple" data-action="select-spread" data-spread="${s.id}">
              <span class="spread-emoji">${s.emoji}</span>
              <div class="spread-info">
                <strong>${s.name}</strong>
                <span>${s.count}张牌 · ${s.desc}</span>
              </div>
            </button>
          `)}
        </div>
      </div>
      <div id="tarot-reading" style="display:none"></div>
    </div>
  `);
}

export function renderTarotReading(container, spreadId, question) {
  const spread = getSpreads().find((s) => s.id === spreadId);
  if (!spread) {return;}
  const cards = shuffleDraw(spread.id);
  const cardReadings = cards.map((card, i) => ({
    ...card,
    position: spread.positions[i].name,
    interpretation: getCardInterpretation(card, question),
  }));

  addDivinationEntry('tarot', {
    spread: spread.name,
    spreadId,
    question,
    cards: cardReadings.map(card => ({
      name: card.name,
      category: card.category,
      isReversed: card.isReversed,
      position: card.position,
      meaning: card.interpretation.meaning,
      advice: card.interpretation.advice,
    })),
  });

  render(container, html`
    <div class="page page-tarot">
      <header class="page-header">
        <h1 class="header-title">🎴 ${spread.name}</h1>
        <p class="header-date">${question ? '问：' + question : '专注内心，感受牌的力量'}</p>
      </header>
      <div class="tarot-grid ${spread.count > 4 ? 'tarot-grid-multi' : ''}">
        ${cardReadings.map((card, i) => html`
          <div class="tarot-card ${card.isReversed ? 'tarot-reversed' : ''}" role="button" tabindex="0" aria-label="翻开${card.position}位置的塔罗牌" data-action="flip-tarot" data-card-index="${i}">
            <div class="tarot-card-inner">
              <div class="tarot-card-front">
                <span class="tarot-card-name">${card.name}</span>
                <span class="tarot-card-cat">${card.category}</span>
                <span class="tarot-card-pos">${card.position}</span>
              </div>
              <div class="tarot-card-back">
                <span class="tarot-card-back-sym">🔮</span>
                <span class="tarot-card-back-label">点击翻转</span>
              </div>
            </div>
          </div>
        `)}
      </div>
      <div class="tarot-interpretation" id="tarot-interpretation" style="display:none">
        ${cardReadings.map((card, i) => {
          const interp = card.interpretation;
          return html`<div class="card-section tarot-detail-card" id="tarot-detail-${i}">
              <div class="tarot-detail-header">
                <span class="tarot-detail-name">${card.position}</span>
                <span class="tarot-detail-cardname ${card.isReversed ? 'reversed' : ''}">${card.name} ${card.isReversed ? '(逆位)' : '(正位)'}</span>
              </div>
              <p class="tarot-detail-meaning">${interp.meaning}</p>
              <div class="tarot-detail-advice"><span class="advice-icon">💫</span><p>${interp.advice}</p></div>
            </div>`;
        })}
      </div>
      <button class="btn-primary" style="width:100%;margin-top:12px" data-action="retry-tarot">🔄 重新占卜</button>
      <button class="btn-secondary" style="width:100%;margin-top:8px" data-action="nav" data-page="divination">返回占卜中心</button>
    </div>
  `);
}

// ============================================================
// 紫微斗数
// ============================================================

export function renderZiweiPage(container) {
  const today = new Date().toISOString().slice(0, 10);
  render(container, html`
    <div class="page page-ziwei">
      <header class="page-header">
        <h1 class="header-title">⭐ 紫薇斗数</h1>
        <p class="header-date">输入出生信息，排布命盘</p>
      </header>
      <div class="ziwei-form card-section">
        <div class="form-group">
          <label class="form-label" for="ziwei-birthdate">出生日期</label>
          <input type="date" class="form-input" id="ziwei-birthdate" value="${today}" max="${today}">
        </div>
        <div class="form-group">
          <label class="form-label" for="ziwei-hour">出生时辰</label>
          <select class="form-input" id="ziwei-hour">
            <option value="0">子时 (23:00-01:00)</option>
            <option value="1">丑时 (01:00-03:00)</option>
            <option value="3">寅时 (03:00-05:00)</option>
            <option value="5">卯时 (05:00-07:00)</option>
            <option value="7">辰时 (07:00-09:00)</option>
            <option value="9">巳时 (09:00-11:00)</option>
            <option value="11">午时 (11:00-13:00)</option>
            <option value="13">未时 (13:00-15:00)</option>
            <option value="15">申时 (15:00-17:00)</option>
            <option value="17">酉时 (17:00-19:00)</option>
            <option value="19">戌时 (19:00-21:00)</option>
            <option value="21">亥时 (21:00-23:00)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="ziwei-gender">性别</label>
          <select class="form-input" id="ziwei-gender">
            <option value="male">男</option>
            <option value="female">女</option>
          </select>
        </div>
        <button class="btn-primary" style="width:100%;margin-top:8px" data-action="calc-ziwei">排布命盘 ✨</button>
      </div>
    </div>
  `);
}

export function renderZiweiResult(container, birthDate, birthHour, birthGender) {
  const result = calculateZiwei(birthDate, birthHour, birthGender);
  const career = firstText([result.career, result.careerAdvice], '事业分析暂未生成，请重新排盘。');
  const wealth = firstText([result.wealth, result.wealthAdvice], '财运分析暂未生成，请重新排盘。');
  addDivinationEntry('ziwei', {
    birthDate,
    birthHour,
    gender: birthGender,
    summary: result.summary,
    career,
    wealth,
  });
  render(container, html`
    <div class="page page-ziwei">
      <header class="page-header">
        <h1 class="header-title">⭐ 紫薇斗数</h1>
        <p class="header-date">${escapeHtml(birthDate)} · ${formatGender(birthGender)}</p>
      </header>
      <div class="card-section"><h3 class="section-title">📋 命盘概要</h3><p>${escapeHtml(result.summary, '命盘概要暂未生成')}</p></div>
      <div class="card-section"><h3 class="section-title">💼 事业分析</h3><p>${escapeHtml(career)}</p></div>
      <div class="card-section"><h3 class="section-title">💰 财运分析</h3><p>${escapeHtml(wealth)}</p></div>
      <button class="btn-primary" style="width:100%;margin-top:8px" data-action="nav" data-page="divination">返回占卜中心</button>
    </div>
  `);
}

// ============================================================
// 诸事一问
// ============================================================

export function renderQuickAskPage(container) {
  const questions = [
    { q: '我最近的事业发展如何？', tag: 'career' },
    { q: '近期的感情运势怎么样？', tag: 'love' },
    { q: '最近财运如何？', tag: 'wealth' },
    { q: '我的学业方面有什么建议？', tag: 'study' },
  ];
  render(container, html`
    <div class="page page-quick">
      <header class="page-header">
        <h1 class="header-title">❓ 诸事一问</h1>
        <p class="header-date">随心发问，获得指引</p>
      </header>
      <div class="quick-form card-section">
        <div class="form-group">
          <label class="form-label" for="quick-question">输入你想问的问题</label>
          <textarea class="form-input quick-input" id="quick-question" placeholder="例如：我最近是否应该换工作？" rows="3" maxlength="200"></textarea>
        </div>
        <div class="quick-examples">
          <p class="example-label">或点击示例问题：</p>
          <div class="example-list">
            ${questions.map(qt => html`
              <button class="chip example-chip" data-action="use-example" data-question="${qt.q}">${qt.q}</button>
            `)}
          </div>
        </div>
        <button class="btn-primary" style="width:100%;margin-top:16px" data-action="quick-ask">🔮 寻求指引</button>
      </div>
    </div>
  `);
}

export function renderQuickAnswer(container, question) {
  const answer = normalizeQuickAnswer(generateQuickAnswer(question));
  addDivinationEntry('quick', {
    question,
    answer: answer.meaning,
    detail: answer.detail,
    icon: answer.icon,
    tag: answer.tag,
  });
  render(container, html`
    <div class="page page-quick">
      <header class="page-header">
        <h1 class="header-title">❓ 指引</h1>
        <p class="header-date">"${escapeHtml(question)}"</p>
      </header>
      <div class="quick-answer card-section">
        <div class="answer-icon">${escapeHtml(answer.icon)}</div>
        <h2 class="answer-title">${escapeHtml(answer.meaning)}</h2>
        <p class="answer-detail">${escapeHtml(answer.detail)}</p>
        <div class="answer-tag"><span class="chip">${escapeHtml(answer.tag)}</span></div>
      </div>
      <button class="btn-primary" style="width:100%;margin-top:12px" data-action="quick-ask-again">❓ 再问一次</button>
      <button class="btn-secondary" style="width:100%;margin-top:8px" data-action="nav" data-page="divination">返回占卜中心</button>
    </div>
  `);
}

// ============================================================
// 占卜历史
// ============================================================

function getHistorySummary(entry) {
  const data = entry.data || {};
  switch (entry.type) {
    case 'bazi': return `八字命盘 · ${firstText([data.riGan, data.birthDate], '未记录')}`;
    case 'tarot': return `塔罗 · ${firstText([data.spread], '未记录牌阵')}`;
    case 'ziwei': return `紫薇斗数 · ${firstText([data.birthDate], '未记录生日')}`;
    case 'quick': return `诸事一问 · ${firstText([data.question], '未记录问题').slice(0, 20)}`;
    default: return '';
  }
}

function renderRecordSection(title, text) {
  return html`<div class="card-section"><h3 class="section-title">${title}</h3><p>${escapeHtml(text, '暂无记录')}</p></div>`;
}

function renderRecordChip(label, value) {
  return html`<span class="record-chip"><strong>${escapeHtml(label)}</strong>${escapeHtml(value, '未记录')}</span>`;
}

function renderQuickRecord(data) {
  const answer = normalizeQuickAnswer(data);
  return html`
    ${renderRecordSection('❓ 问题', firstText([data.question], '未记录问题'))}
    <div class="quick-answer card-section">
      <div class="answer-icon">${escapeHtml(answer.icon)}</div>
      <h2 class="answer-title">${escapeHtml(answer.meaning)}</h2>
      <p class="answer-detail">${escapeHtml(answer.detail)}</p>
      <div class="answer-tag"><span class="chip">${escapeHtml(answer.tag)}</span></div>
    </div>
  `;
}

function renderBaziRecord(data) {
  return html`
    <div class="record-chip-row">
      ${renderRecordChip('生日', firstText([data.birthDate], '未记录'))}
      ${renderRecordChip('时辰', firstText([data.birthHour], '未记录'))}
      ${renderRecordChip('日主', firstText([data.riGan], '未记录'))}
      ${renderRecordChip('生肖', firstText([data.zodiac], '未记录'))}
    </div>
    ${renderRecordSection('🎯 命理概要', firstText([data.summary, data.baziSummary], '命理概要暂未记录'))}
  `;
}

function renderZiweiRecord(data) {
  return html`
    <div class="record-chip-row">
      ${renderRecordChip('生日', firstText([data.birthDate], '未记录'))}
      ${renderRecordChip('时辰', firstText([data.birthHour], '未记录'))}
      ${renderRecordChip('性别', formatGender(data.gender))}
    </div>
    ${renderRecordSection('📋 命盘概要', firstText([data.summary], '命盘概要暂未记录'))}
    ${renderRecordSection('💼 事业分析', firstText([data.career, data.careerAdvice], '事业分析暂未记录'))}
    ${renderRecordSection('💰 财运分析', firstText([data.wealth, data.wealthAdvice], '财运分析暂未记录'))}
  `;
}

function renderTarotCardRecord(card, index) {
  if (!card) {
    return html`<li>${escapeHtml(`第${index + 1}张牌`)}</li>`;
  }
  if (typeof card === 'string') {
    return html`<li>${escapeHtml(card, `第${index + 1}张牌`)}</li>`;
  }

  const name = firstText([card.name], `第${index + 1}张牌`);
  const position = firstText([card.position], `第${index + 1}张`);
  const orientation = card.isReversed === true ? '逆位' : card.isReversed === false ? '正位' : '';
  return html`
    <li>
      <strong>${escapeHtml(position)}：${escapeHtml(name)}${orientation ? `（${orientation}）` : ''}</strong>
      ${hasDisplayText(card.meaning) ? html`<p>${escapeHtml(card.meaning)}</p>` : ''}
      ${hasDisplayText(card.advice) ? html`<p class="record-card-advice">${escapeHtml(card.advice)}</p>` : ''}
    </li>
  `;
}

function renderTarotRecord(data) {
  const cards = Array.isArray(data.cards) ? data.cards : [];
  return html`
    <div class="record-chip-row">
      ${renderRecordChip('牌阵', firstText([data.spread], '未记录牌阵'))}
      ${renderRecordChip('问题', firstText([data.question], '未填写问题'))}
    </div>
    <div class="card-section">
      <h3 class="section-title">🎴 牌面记录</h3>
      ${cards.length === 0
        ? html`<p>暂无牌面记录</p>`
        : html`<ol class="record-card-list">${cards.map((card, index) => renderTarotCardRecord(card, index))}</ol>`
      }
    </div>
  `;
}

function renderHistoryDetailBody(entry) {
  const data = entry.data || {};
  switch (entry.type) {
    case 'bazi': return renderBaziRecord(data);
    case 'tarot': return renderTarotRecord(data);
    case 'ziwei': return renderZiweiRecord(data);
    case 'quick': return renderQuickRecord(data);
    default: return renderRecordSection('🔮 记录内容', JSON.stringify(data));
  }
}

export function renderDivinationHistoryDetail(container, index) {
  const entry = state.divinationHistory[index];
  if (!entry) {
    render(container, html`
      <div class="page page-divination-history">
        <header class="page-header">
          <h1 class="header-title">📜 占卜记录</h1>
          <p class="header-date">未找到这条记录</p>
        </header>
        <div class="empty-state"><span style="font-size:48px">🔮</span><p>这条占卜记录可能已经被清空</p></div>
        <button class="btn-secondary" style="width:100%;margin-top:12px" data-action="nav" data-page="divhistory">返回占卜记录</button>
      </div>
    `);
    return;
  }

  render(container, html`
    <div class="page page-divination-record">
      <header class="page-header">
        <h1 class="header-title">${escapeHtml(TYPE_LABELS[entry.type] || '🔮 占卜记录')}</h1>
        <p class="header-date">${escapeHtml(entry.dateStr, '未记录日期')} ${escapeHtml(entry.timeStr, '')}</p>
      </header>
      ${renderHistoryDetailBody(entry)}
      <button class="btn-primary" style="width:100%;margin-top:8px" data-action="nav" data-page="divination">返回占卜中心</button>
      <button class="btn-secondary" style="width:100%;margin-top:8px" data-action="nav" data-page="divhistory">查看全部记录</button>
    </div>
  `);
}

export function renderDivinationHistory(container) {
  const history = state.divinationHistory || [];
  render(container, html`
    <div class="page page-divination-history">
      <header class="page-header">
        <h1 class="header-title">📜 占卜记录</h1>
        <p class="header-date">共 ${history.length} 条记录</p>
      </header>
      ${history.length === 0
        ? html`<div class="empty-state"><span style="font-size:48px">🔮</span><p>暂无占卜记录</p></div>`
        : html`<div class="history-list">${history.map((entry, index) => html`
            <button class="history-item ripple" type="button" data-action="open-div-history" data-index="${index}">
              <div class="history-left">
                <span class="history-type">${escapeHtml(TYPE_LABELS[entry.type] || entry.type)}</span>
                <span class="history-date">${escapeHtml(entry.dateStr, '未记录日期')} ${escapeHtml(entry.timeStr, '')}</span>
              </div>
              <div class="history-summary">${escapeHtml(getHistorySummary(entry), '占卜记录')}</div>
            </button>
          `)}</div>`
      }
      ${history.length > 0 ? html`<button class="btn-secondary" style="width:100%;margin-top:12px" data-action="clear-divination-history">清空记录</button>` : ''}
    </div>
  `);
}
