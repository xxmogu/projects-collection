/**
 * 通用 UI 组件
 * 从 ui.js 拆分: buildYaoLines, animateCompass, openDetail, closeDetail, showToast, filterHexagrams
 */

import { state } from '../modules/state.js';
import { TRIGRAMS, TRIGRAM_POSITIONS, ELEMENT_COLORS, DIRECTION_ANGLE } from '../modules/constants.js';
import { getHexagramByIndex } from '../modules/data.js';
import { hexagramSymbol } from '../modules/utils.js';
import { html, render } from './safeDom.js';

// ============================================================
// 六爻条
// ============================================================

export function buildYaoLines(binary) {
  const names = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];
  const rows = [];
  for (let i = 5; i >= 0; i--) {
    const isYang = binary[i] === '1';
    const pos = 6 - i;
    rows.push(html`
      <div class="yao-row">
        <span class="yao-name">${names[pos - 1]}</span>
        <div class="yao-bar ${isYang ? 'yao-yang' : 'yao-yin'}">
          <div class="yao-fill"></div>
        </div>
        <span class="yao-type">${isYang ? '阳' : '阴'}</span>
      </div>`);
  }
  return html`${rows}`;
}

// ============================================================
// 卦象网格项（内部）
// ============================================================

export function hexagramGridItem(h) {
  return html`
    <button class="hexagram-grid-item ripple" data-action="open-detail" data-hexagram="${h.i}" aria-label="${h.nc}">
      <span class="grid-symbol">${hexagramSymbol(h.i)}</span>
      <span class="grid-name">${h.nc}</span>
      <span class="grid-pinyin">${h.p}</span>
      <span class="grid-index">${h.i}</span>
    </button>`;
}

// ============================================================
// 罗盘动画
// ============================================================

export function animateCompass(stage, hexDir, duration = 2000) {
  if (!stage) {return;}
  if (state.compassAnimFrame) {cancelAnimationFrame(state.compassAnimFrame);}

  const dirAngle = DIRECTION_ANGLE[hexDir] || 0;
  const baseAngle = (360 - dirAngle) % 360;
  const extraSpins = 360 * 3;
  const targetDeg = baseAngle + extraSpins;
  const startTime = performance.now();

  function easeOutSpin(t) {
    return 1 - Math.pow(1 - t, 3.5);
  }

  function frame(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1.0);
    const easedT = easeOutSpin(t);
    const currentDeg = targetDeg * easedT;
    stage.style.transform = `translate(-50%, -50%) rotate(${currentDeg}deg)`;

    if (t < 1.0) {
      state.compassAnimFrame = requestAnimationFrame(frame);
    } else {
      stage.style.transform = `translate(-50%, -50%) rotate(${baseAngle}deg)`;
      state.compassAnimFrame = null;
      onCompassSettle(hexDir);
    }
  }
  state.compassAnimFrame = requestAnimationFrame(frame);
}

function onCompassSettle(hexDir) {
  document.querySelectorAll('.compass-trigram.highlight').forEach(el => el.classList.remove('highlight'));
  const target = document.querySelector(`.compass-trigram[data-dir="${hexDir}"]`);
  if (target) {
    target.classList.add('highlight');
    const tp = TRIGRAM_POSITIONS.find(t => t.dir === hexDir);
    const trigramData = tp ? TRIGRAMS[tp.trigram] : null;
    const glowColor = trigramData ? ELEMENT_COLORS[trigramData.el] : 'var(--color-primary)';
    target.style.setProperty('--highlight-color', glowColor);
  }
}

// ============================================================
// 底部详情面板
// ============================================================

export function openDetail(index, options = {}) {
  const h = getHexagramByIndex(index);
  if (!h) {return;}
  const sym = hexagramSymbol(h.i);
  const ut = TRIGRAMS[h.ut];
  const lt = TRIGRAMS[h.lt];
  const sheet = document.getElementById('detail-sheet');
  const content = document.getElementById('sheet-content');

  if (!sheet || !content) {return;}

  render(content, html`
    <div class="detail-header">
      <span class="detail-symbol">${sym}</span>
      <h2 id="detail-sheet-title">${h.nc}</h2>
      <span class="detail-pinyin">${h.p}</span>
    </div>
    <div class="detail-trigrams">
      <span class="detail-trigram">☰ ${ut.n}（${ut.at}）</span>
      <span class="detail-trigram">☷ ${lt.n}（${lt.at}）</span>
    </div>
    <div class="detail-yao">${buildYaoLines(h.b)}</div>
    <div class="detail-section">
      <h3>卦辞</h3>
      <p class="detail-text">${h.j}</p>
      <p class="detail-text-cn">${h.jc}</p>
    </div>
    <div class="detail-section">
      <h3>大象辞</h3>
      <p class="detail-text">${h.im}</p>
      <p class="detail-text-cn">${h.ic}</p>
    </div>
    <div class="detail-section ai-reading-card" id="ai-reading-detail">
      <div class="ai-reading-header">
        <div>
          <h3>AI 解读</h3>
          <p class="ai-reading-desc">基于当前卦象生成补充参考。</p>
        </div>
        <button class="btn-secondary ai-reading-action" data-action="generate-ai-reading" data-context-type="${options.contextType || 'manual'}" data-hexagram="${h.i}" data-date="${options.dateStr || ''}" data-moving-line="${options.movingLine || ''}">
          生成
        </button>
      </div>
      <div class="ai-reading-body" data-ai-body="detail">
        <p class="ai-reading-placeholder">生成后会显示综合判断、建议与注意事项。</p>
      </div>
    </div>
  `);

  sheet.classList.add('open');
  sheet.dataset.hexagram = index;
  sheet.setAttribute('aria-hidden', 'false');
}

export function closeDetail() {
  const sheet = document.getElementById('detail-sheet');
  if (sheet) {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
  }
}

// ============================================================
// Toast 消息
// ============================================================

export function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) {return;}
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ============================================================
// 卦象搜索过滤
// ============================================================

export function filterHexagrams() {
  const query = document.getElementById('hexagram-search')?.value?.trim().toLowerCase() || '';
  const items = document.querySelectorAll('.hexagram-grid-item');
  const section = document.getElementById('browse-section');
  const empty = document.getElementById('browse-empty');
  let anyVisible = false;

  items.forEach(item => {
    const name = item.querySelector('.grid-name')?.textContent || '';
    const pinyin = item.querySelector('.grid-pinyin')?.textContent || '';
    const idx = item.querySelector('.grid-index')?.textContent || '';
    const matches = !query || name.includes(query) || pinyin.includes(query) || idx === query;
    item.style.display = matches ? '' : 'none';
    if (matches) {anyVisible = true;}
  });

  if (section) {section.style.display = anyVisible || !query ? '' : 'none';}
  if (empty) {empty.style.display = query && !anyVisible ? '' : 'none';}
}
