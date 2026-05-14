/**
 * 周易每日一卦 — 应用入口
 *
 * 职责：
 * 1. 异步加载六十四卦数据
 * 2. 恢复应用状态
 * 3. 构建 App Shell
 * 4. 注册页面渲染器
 * 5. 初始化全局事件监听
 * 6. 路由到首页
 */

import { loadHexagramData, isDataInitialized } from './modules/data.js';
import { state, loadState, hydrateRemoteState } from './modules/state.js';
import { initializeAuth } from './modules/auth.js';
import { getTodayStr, getDailyHexagram } from './modules/utils.js';
import { applyTheme } from './modules/events.js';
import {
  buildAppShell, updateStatusTime, registerPage, navigateTo,
  renderTodayPage, renderHistoryPage, renderBrowsePage, renderSettingsPage,
  renderDivinationHub, renderBaziPage,
  renderTarotPage,
  renderZiweiPage,
  renderQuickAskPage,
  renderDivinationHistory
} from './ui/index.js';
import { setupGlobalListeners } from './modules/events.js';
import { html, render } from './ui/safeDom.js';

// ============================================================
// 应用初始化
// ============================================================

async function init() {
  setupErrorBoundary();

  // 1. 恢复本地状态
  await loadState();
  await hydrateRemoteState();

  // 1.5. 初始化用户认证（Supabase Auth 会话恢复）
  initializeAuth().catch((err) => {
    console.warn('iching: auth initialization failed', err);
  });

  // 2. 异步加载卦象数据
  try {
    await loadHexagramData();
  } catch (err) {
    console.error('iching: 数据加载失败', err);
  }

  if (!isDataInitialized()) {
    showFatalError('数据加载失败，请检查网络后重试');
    return;
  }

  state.dataLoaded = true;

  // 3. 计算今日卦象（缓存到 state 供各页面复用）
  state.todayStr = getTodayStr();
  state.todayDivination = getDailyHexagram(state.todayStr);
  state.todayIndex = state.todayDivination.hexagramIndex;

  // 4. 应用主题
  applyTheme(state.theme);

  // 5. 构建 App Shell
  buildAppShell();

  // 6. 注册页面渲染器
  registerPage('today', renderTodayPage);
  registerPage('history', renderHistoryPage);
  registerPage('divination', renderDivinationHub);
  registerPage('browse', renderBrowsePage);
  registerPage('bazi', renderBaziPage);
  registerPage('tarot', renderTarotPage);
  registerPage('ziwei', renderZiweiPage);
  registerPage('quick', renderQuickAskPage);
  registerPage('divhistory', renderDivinationHistory);
  registerPage('settings', renderSettingsPage);

  // 7. 初始化全局事件
  setupGlobalListeners();

  // 8. 启动状态栏时钟
  updateStatusTime();
  setInterval(updateStatusTime, 30000);

  // 9. 导航到首页
  navigateTo('today', false);

  // 10. 隐藏启动画面
  setTimeout(() => {
    const splash = document.getElementById('splash');
    if (splash) {splash.classList.add('hidden');}
  }, 400);
}

function showFatalError(msg) {
  const root = document.getElementById('app-root');
  if (root) {
    render(root, html`
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;padding:24px;text-align:center;">
        <span style="font-size:48px">📿</span>
        <h2 style="margin-top:16px;font-size:20px">出错了</h2>
        <p style="margin-top:8px;color:var(--color-on-surface-variant)">${msg}</p>
        <button data-action="reload-app" style="margin-top:24px;padding:10px 24px;border-radius:100px;border:none;background:var(--color-primary);color:var(--color-on-primary);font-size:14px;cursor:pointer;">
          重新加载
        </button>
      </div>
    `);
    root.querySelector('[data-action="reload-app"]')?.addEventListener('click', () => {
      window.location.reload();
    });
  }
}

let errorBoundaryReady = false;
function setupErrorBoundary() {
  if (errorBoundaryReady) {return;}
  errorBoundaryReady = true;

  window.addEventListener('error', (event) => {
    console.error('iching: uncaught error', event.error || event.message);
    window.dispatchEvent(new CustomEvent('iching:toast', {
      detail: { message: '页面出现异常，已记录错误' },
    }));
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('iching: unhandled promise rejection', event.reason);
    window.dispatchEvent(new CustomEvent('iching:toast', {
      detail: { message: '后台操作失败，请稍后重试' },
    }));
  });
}

// ============================================================
// 启动
// ============================================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
