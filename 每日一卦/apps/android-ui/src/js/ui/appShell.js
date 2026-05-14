/**
 * App Shell — 应用外壳构建与状态信息
 * 从 ui.js 拆分: buildAppShell, updateStatusTime
 */

import { html, render } from './safeDom.js';

export function buildAppShell() {
  const root = document.getElementById('app-root');
  if (!root) {return;}
  render(root, html`
    <div class="status-bar"><span class="status-time" id="status-time">12:00</span></div>
    <main class="main-content" id="main-content" tabindex="-1"></main>
    <nav class="bottom-nav" id="bottom-nav" aria-label="主要导航">
      <button class="nav-item" data-page="today" aria-label="今日卦象">
        <span class="nav-icon">◈</span><span class="nav-label">今日</span>
      </button>
      <button class="nav-item" data-page="history" aria-label="历史卦象">
        <span class="nav-icon">☰</span><span class="nav-label">历史</span>
      </button>
      <button class="nav-item" data-page="divination" aria-label="占卜中心">
        <span class="nav-icon">🔮</span><span class="nav-label">占卜</span>
      </button>
      <button class="nav-item" data-page="settings" aria-label="个人设置">
        <span class="nav-icon">☯</span><span class="nav-label">我</span>
      </button>
    </nav>
    <div class="detail-sheet" id="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-sheet-title" aria-hidden="true">
      <div class="sheet-handle"></div>
      <div class="sheet-content" id="sheet-content"></div>
    </div>
    <div class="toast" id="toast" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="ripple-container" id="ripple-container"></div>
  `);
}

export function updateStatusTime() {
  const el = document.getElementById('status-time');
  if (el) {
    el.textContent = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    });
  }
}
