/**
 * 页面: 卦序浏览
 * 从 ui.js 拆分: renderBrowsePage
 */

import { listAllHexagrams } from '../../modules/data.js';
import { hexagramGridItem } from '../components.js';
import { html, render } from '../safeDom.js';

export function renderBrowsePage(container) {
  const all = listAllHexagrams();
  const upper = all.slice(0, 30);
  const lower = all.slice(30, 64);

  render(container, html`
    <div class="page page-browse">
      <header class="page-header">
        <h1 class="header-title">六十四卦</h1>
        <div class="search-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="search" aria-label="搜索卦名、拼音、属性" placeholder="搜索卦名、拼音、属性..." id="hexagram-search" data-action="filter-hexagrams">
        </div>
      </header>
      <div class="browse-section" id="browse-section">
        <h3 class="section-label">上经 · 三十卦</h3>
        <div class="hexagram-grid" id="upper-grid">${upper.map(hexagramGridItem)}</div>
        <h3 class="section-label">下经 · 三十四卦</h3>
        <div class="hexagram-grid" id="lower-grid">${lower.map(hexagramGridItem)}</div>
      </div>
      <div class="browse-empty" id="browse-empty" style="display:none">
        <span style="font-size:48px">🔍</span>
        <p>未找到匹配的卦象</p>
        <p style="font-size:14px;color:var(--color-on-surface-variant)">尝试其他关键词</p>
      </div>
    </div>
  `);
}
