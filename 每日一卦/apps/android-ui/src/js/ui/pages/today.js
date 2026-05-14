/**
 * 页面: 今日卦象
 * 从 ui.js 拆分: renderTodayPage
 */

import { state } from '../../modules/state.js';
import { TRIGRAMS, TRIGRAM_POSITIONS, ELEMENT_COLORS } from '../../modules/constants.js';
import { getHexagramByIndex } from '../../modules/data.js';
import { hexagramSymbol, getDayLabel } from '../../modules/utils.js';
import { buildYaoLines, animateCompass } from '../components.js';
import { html, render } from '../safeDom.js';

export function renderTodayPage(container) {
  const today = state.todayStr || '';
  const idx = state.todayIndex || 1;
  const daily = state.todayDivination;
  const h = getHexagramByIndex(idx);
  const sym = hexagramSymbol(h.i);
  const ut = TRIGRAMS[h.ut];
  const lt = TRIGRAMS[h.lt];
  const movingLineText = daily?.movingLine ? `${daily.movingLine}爻动` : '动爻未定';
  const lunarText = daily?.lunarText || '农历未定';
  const methodText = daily
    ? `梅花易数 · ${daily.yearBranch}${daily.yearBranchNumber} + ${daily.lunarMonth}月 + ${daily.lunarDay}日 + ${daily.hourBranch}时${daily.hourBranchNumber}`
    : '梅花易数 · 年月日时起卦';

  render(container, html`
    <div class="page page-today">
      <div class="compass-viewport" id="compass-viewport" aria-label="周易八卦罗盘">
        <div class="compass-stage" id="compass-stage">
          <div class="compass-disc">
            <div class="compass-ring compass-ring-outer"></div>
            <div class="compass-ring compass-ring-inner"></div>
            ${TRIGRAM_POSITIONS.map(tp => {
              const tdata = TRIGRAMS[tp.trigram];
              return html`<div class="compass-trigram" data-dir="${tp.dir}" data-trigram="${tp.trigram}"
                   style="--angle:${tp.angle}deg; --elem-color:${ELEMENT_COLORS[tdata.el] || '#B8860B'}">
                <span class="compass-trigram-sym">${tp.sym}</span>
                <span class="compass-trigram-name">${tp.trigram}</span>
                <span class="compass-trigram-dir">${tp.dir}</span>
              </div>`;
            })}
            ${[0,45,90,135,180,225,270,315].map(a => html`
              <div class="compass-tick" style="--angle:${a}deg">
                <span class="compass-tick-mark"></span>
              </div>`)}
            <div class="compass-center">
              <span class="compass-center-sym">☯</span>
            </div>
          </div>
        </div>
        <div class="compass-indicator">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="currentColor"><path d="M10 14L0 0h20L10 14z"/></svg>
          <span class="compass-indicator-label">今日方位</span>
        </div>
      </div>
      <header class="page-header">
        <p class="header-date">${today} · ${getDayLabel(today)}</p>
        <h1 class="header-title">今日卦象 · ${h.nc}</h1>
      </header>
      <div class="hexagram-card" id="daily-card">
        <div class="card-glow" style="color:${ELEMENT_COLORS[ut.el] || '#B8860B'}"></div>
        <div class="card-main">
          <span class="card-symbol">${sym}</span>
          <div class="card-info">
            <h2 class="card-name">${h.nc}</h2>
            <p class="card-pinyin">${h.p} · 第${h.i}卦 · ${movingLineText}</p>
            <div class="card-trigrams">
              <span class="trigram-badge">上${ut.sym} ${h.ut}(${ut.nat})</span>
              <span class="trigram-badge">下${lt.sym} ${h.lt}(${lt.nat})</span>
            </div>
            <p class="card-method">${methodText}</p>
          </div>
        </div>
        <div class="yao-lines">${buildYaoLines(h.b)}</div>
        <p class="card-judgment">"${h.j}"</p>
        <p class="card-judgment-cn">${h.jc}</p>
        <button class="btn-primary card-detail-btn" data-action="open-detail" data-hexagram="${h.i}">
          查看完整解读
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
      <div class="info-chips">
        <div class="chip"><span class="chip-icon">☯</span>梅花易数</div>
        <div class="chip"><span class="chip-icon">月</span>${lunarText}</div>
        <div class="chip"><span class="chip-icon">爻</span>${movingLineText}</div>
        <div class="chip"><span class="chip-icon">🎯</span>${h.a.split('、')[0]}</div>
        <div class="chip"><span class="chip-icon">🌿</span>五行: ${h.e}</div>
        <div class="chip"><span class="chip-icon">🧭</span>方位: ${h.d}</div>
        <div class="chip chip-fav ${state.favorites.includes(h.i) ? 'active' : ''}" role="button" tabindex="0" aria-label="${state.favorites.includes(h.i) ? '取消收藏当前卦象' : '收藏当前卦象'}" data-action="toggle-fav" data-hexagram="${h.i}">
          <span class="chip-icon">${state.favorites.includes(h.i) ? '❤️' : '🤍'}</span>收藏
        </div>
      </div>
      <div class="ai-reading-card card-section" id="ai-reading-daily" data-ai-slot="daily">
        <div class="ai-reading-header">
          <div>
            <h3 class="section-title">AI 卦象解读</h3>
            <p class="ai-reading-desc">结合本卦、动爻与今日语境生成补充参考。</p>
          </div>
          <button class="btn-secondary ai-reading-action" data-action="generate-ai-reading" data-context-type="daily" data-hexagram="${h.i}" data-date="${today}" data-moving-line="${daily?.movingLine || ''}">
            生成解读
          </button>
        </div>
        <div class="ai-reading-body" data-ai-body="daily">
          <p class="ai-reading-placeholder">点击生成后，会在此显示结构化解读。</p>
        </div>
      </div>
      <div class="image-section">
        <h3 class="section-title">📖 大象传</h3>
        <blockquote class="image-quote">${h.im}</blockquote>
        <p class="image-interpretation">${h.ic}</p>
      </div>
      <div class="trigram-detail">
        <h3 class="section-title">🔮 上下卦解析</h3>
        <div class="trigram-cards">
          <div class="trigram-card upper">
            <span class="trigram-sym">${ut.sym}</span>
            <strong>上卦: ${h.ut}</strong>
            <span>${ut.nat} · ${ut.attr} · ${ut.el} · ${ut.dir}</span>
          </div>
          <div class="trigram-card lower">
            <span class="trigram-sym">${lt.sym}</span>
            <strong>下卦: ${h.lt}</strong>
            <span>${lt.nat} · ${lt.attr} · ${lt.el} · ${lt.dir}</span>
          </div>
        </div>
      </div>
    </div>
  `);

  const stage = document.getElementById('compass-stage');
  if (stage) {
    setTimeout(() => animateCompass(stage, h.d), 200);
  }
}
