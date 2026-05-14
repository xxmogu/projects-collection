/**
 * 页面: 历史卦象
 * 从 ui.js 拆分: renderHistoryPage
 */

import { state } from '../../modules/state.js';
import { getHexagramByIndex } from '../../modules/data.js';
import { hexagramSymbol, getDailyHexagram } from '../../modules/utils.js';
import { html, render } from '../safeDom.js';

export function renderHistoryPage(container) {
  const today = state.todayStr || '';
  const entries = [];
  const d = new Date(today + 'T00:00:00Z');
  for (let i = 13; i >= 0; i--) {
    const cd = new Date(d);
    cd.setUTCDate(cd.getUTCDate() - i);
    const ds = cd.toISOString().slice(0, 10);
    const daily = getDailyHexagram(ds);
    const h = getHexagramByIndex(daily.hexagramIndex);
    entries.push({ date: ds, hexagram: h, daily });
  }

  render(container, html`
    <div class="page page-history">
      <header class="page-header">
        <h1 class="header-title">历史卦象</h1>
        <p class="header-date">近14天回顾</p>
      </header>
      <div class="timeline" id="timeline">
        ${entries.map(e => {
          const isToday = e.date === today;
          return html`<div class="timeline-item ${isToday ? 'timeline-today' : ''}" role="button" tabindex="0" aria-label="查看${e.hexagram.nameCN || e.hexagram.name || '卦象'}详情" data-action="open-detail" data-hexagram="${e.hexagram.i}" data-context-type="history" data-date="${e.date}" data-moving-line="${e.daily.movingLine}">
            <div class="timeline-dot ${isToday ? 'dot-today' : ''}"></div>
            <div class="timeline-card ripple">
              <div class="tl-left"><span class="tl-symbol">${hexagramSymbol(e.hexagram.i)}</span></div>
              <div class="tl-center">
                <span class="tl-name">${e.hexagram.nc}</span>
                <span class="tl-judgment">${e.daily.movingLine}爻动 · ${e.hexagram.j.slice(0,12)}${e.hexagram.j.length > 12 ? '...' : ''}</span>
              </div>
              <div class="tl-right">
                <span class="tl-date">${isToday ? '今天' : e.date.slice(5)}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </div>
          </div>`;
        })}
      </div>
    </div>
  `);
}
