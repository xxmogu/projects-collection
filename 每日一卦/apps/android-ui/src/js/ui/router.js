/**
 * 路由与页面切换
 * 从 ui.js 拆分: registerPage, navigateTo, refreshCurrentPage
 */

import { state } from '../modules/state.js';
import { clear } from './safeDom.js';

const pageRenderers = new Map();

export function registerPage(name, renderer) {
  pageRenderers.set(name, renderer);
}

export function navigateTo(page, animate = true) {
  state.currentPage = page;
  const main = document.getElementById('main-content');
  if (!main) {return;}

  const renderer = pageRenderers.get(page);
  if (!renderer) {
    console.warn('iching: unknown page', page);
    return;
  }

  if (animate) {
    main.style.opacity = '0';
    main.style.transform = 'translateY(8px)';
    setTimeout(() => {
      clear(main);
      renderer(main);
      focusMainContent(main);
      main.style.opacity = '1';
      main.style.transform = 'translateY(0)';
    }, 120);
  } else {
    clear(main);
    renderer(main);
    focusMainContent(main);
    main.style.opacity = '1';
    main.style.transform = 'translateY(0)';
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    const isActive = btn.dataset.page === page;
    btn.classList.toggle('nav-active', isActive);
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
}

export function refreshCurrentPage() {
  navigateTo(state.currentPage, false);
}

function focusMainContent(main) {
  if (document.activeElement && document.activeElement !== document.body) {
    return;
  }
  main.focus({ preventScroll: true });
}
