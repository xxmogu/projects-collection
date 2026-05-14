/**
 * 事件处理层
 *
 * 所有用户交互的事件监听与处理集中于此。
 * 使用事件委托模式，避免内联 onclick，支持 CSP。
 */

import {
  setTheme,
  toggleFavorite as stateToggleFavorite,
  setNotificationsEnabled,
  setPushTime,
  addHistoryEntry,
  clearDivinationHistory,
  createUserDataExport,
  refreshUserAccountState,
} from './state.js';
import {
  signInWithEmail,
  signOut,
  signUpWithEmail,
  validateAuthForm,
} from './auth.js';
import { requestIChingAiReading } from './aiInterpretation.js';
import { downloadUserDataExport, shareUserDataExport } from './userData.js';
import { openDetail, closeDetail, showToast, refreshCurrentPage, filterHexagrams, navigateTo, renderBaziResult, renderTarotReading, renderZiweiResult, renderQuickAnswer, renderDivinationHistoryDetail } from '../ui/index.js';
import { html, render } from '../ui/safeDom.js';
import { getTodayStr } from './utils.js';

// ============================================================
// 交互操作
// ============================================================

export function toggleFavorite(index) {
  const isAdded = stateToggleFavorite(index);
  showToast(isAdded ? '已加入收藏 ⭐' : '已取消收藏');
  refreshCurrentPage();
}

export function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  setTheme(theme);
}

export function toggleNotifications(enabled) {
  setNotificationsEnabled(enabled);
  showToast(enabled ? '🔔 推送已开启' : '🔕 推送已关闭');
}

export function updatePushTime(time) {
  setPushTime(time);
  showToast(`推送时间设为 ${time}`);
}

export function exportUserData() {
  const payload = createUserDataExport();
  downloadUserDataExport(payload);
  showToast('数据导出已生成');
}

export async function shareUserData() {
  const payload = createUserDataExport();
  try {
    const result = await shareUserDataExport(payload);
    showToast(result === 'shared' ? '已打开系统分享' : '当前设备不支持分享，已下载导出文件');
  } catch (e) {
    if (e?.name === 'AbortError') {return;}
    console.warn('iching: share failed, falling back to download', e);
    downloadUserDataExport(payload);
    showToast('分享失败，已下载导出文件');
  }
}

function authFormValues() {
  return {
    email: document.getElementById('auth-email')?.value || '',
    password: document.getElementById('auth-password')?.value || '',
  };
}

async function handleAuthAction(action) {
  const { email, password } = authFormValues();
  const validationError = action === 'auth-sign-out' ? null : validateAuthForm(email, password);
  if (validationError) {
    showToast(validationError);
    return;
  }

  try {
    if (action === 'auth-sign-in') {
      await signInWithEmail(email, password);
      await refreshUserAccountState();
      showToast('登录成功，数据已合并');
    } else if (action === 'auth-sign-up') {
      await signUpWithEmail(email, password);
      await refreshUserAccountState();
      showToast('账号已创建，游客数据已保留');
    } else {
      await signOut();
      await refreshUserAccountState();
      showToast('已退出，当前为游客模式');
    }
    refreshCurrentPage();
  } catch (error) {
    showToast(error.message || '账号操作失败');
    refreshCurrentPage();
  }
}

function renderAiReadingResult(container, result) {
  const r = result.reading;
  render(container, html`
    <div class="ai-reading-result">
      <div class="ai-reading-meta">
        <span>${result.cached ? '已缓存' : '新生成'}</span>
        <span>${result.model}</span>
      </div>
      <section><strong>总览</strong><p>${r.summary}</p></section>
      <section><strong>处境</strong><p>${r.situation}</p></section>
      <section><strong>动爻</strong><p>${r.changingLines}</p></section>
      <section><strong>建议</strong><p>${r.advice}</p></section>
      <section><strong>提醒</strong><p>${r.cautions}</p></section>
      <section><strong>追问</strong><p>${r.followUpQuestion}</p></section>
    </div>
  `);
}

async function handleAiReading(el) {
  const card = el.closest('.ai-reading-card');
  const body = card?.querySelector('[data-ai-body]');
  if (!body) {return;}

  el.disabled = true;
  render(body, html`<p class="ai-reading-placeholder">正在生成解读...</p>`);

  try {
    const result = await requestIChingAiReading({
      hexagramIndex: el.dataset.hexagram,
      dateStr: el.dataset.date,
      movingLine: el.dataset.movingLine,
      contextType: el.dataset.contextType || 'daily',
    });
    renderAiReadingResult(body, result);
    showToast(result.cached ? '已读取 AI 解读缓存' : 'AI 解读已生成');
  } catch (error) {
    render(body, html`<p class="ai-reading-error">${error.message || 'AI 解读暂时不可用'}</p>`);
    showToast(error.message || 'AI 解读暂时不可用');
  } finally {
    el.disabled = false;
  }
}

// ============================================================
// 全局事件监听初始化
// ============================================================

export function setupGlobalListeners() {
  // 点击事件委托
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) {return;}
    const action = el.dataset.action;
    const hexagramIdx = el.dataset.hexagram ? parseInt(el.dataset.hexagram) : null;

    switch (action) {
      case 'open-detail':
        if (hexagramIdx) {
          openDetail(hexagramIdx, {
            contextType: el.dataset.contextType || 'manual',
            dateStr: el.dataset.date || '',
            movingLine: el.dataset.movingLine || '',
          });
          const today = getTodayStr();
          addHistoryEntry(today, hexagramIdx, '');
        }
        break;
      case 'toggle-fav':
        e.stopPropagation();
        if (hexagramIdx) {toggleFavorite(hexagramIdx);}
        break;
      case 'nav':
        if (el.dataset.page) {navigateTo(el.dataset.page);}
        break;
      case 'open-divination':
        if (el.dataset.type) {navigateTo(el.dataset.type);}
        break;
      case 'calc-bazi': {
        const dateEl = document.getElementById('bazi-birthdate');
        const hourEl = document.getElementById('bazi-hour');
        const genderEl = document.getElementById('bazi-gender');
        if (!dateEl || !hourEl) {return;}
        const birthDate = dateEl.value;
        const birthHour = hourEl.value;
        const birthGender = genderEl ? genderEl.value : 'male';
        if (!birthDate) {
          showToast('请先选择出生日期');
          return;
        }
        const mainContent = document.getElementById('main-content');
        if (mainContent) {renderBaziResult(mainContent, birthDate, birthHour, birthGender);}
        break;
      }
      case 'select-spread': {
        const spreadId = el.dataset.spread;
        const questionEl = document.getElementById('tarot-question');
        const question = questionEl ? questionEl.value.trim() : '';
        const mainContent = document.getElementById('main-content');
        if (mainContent && spreadId) {
          renderTarotReading(mainContent, spreadId, question);
        }
        break;
      }
      case 'flip-tarot': {
        const cardIndex = parseInt(el.dataset.cardIndex);
        const allCards = document.querySelectorAll('.tarot-card');
        if (allCards[cardIndex]) {
          allCards[cardIndex].classList.add('tarot-flipped');
        }
        const flippedCount = document.querySelectorAll('.tarot-card.tarot-flipped').length;
        const totalCount = allCards.length;
        if (flippedCount >= totalCount) {
          const interp = document.getElementById('tarot-interpretation');
          if (interp) {interp.style.display = '';}
          showToast('✨ 所有牌已翻开');
        }
        break;
      }
      case 'retry-tarot':
        navigateTo('tarot', false);
        break;
      case 'calc-ziwei': {
        const dateEl = document.getElementById('ziwei-birthdate');
        const hourEl = document.getElementById('ziwei-hour');
        const genderEl = document.getElementById('ziwei-gender');
        if (!dateEl || !hourEl) {return;}
        const birthDate = dateEl.value;
        const birthHour = hourEl.value;
        const birthGender = genderEl ? genderEl.value : 'male';
        if (!birthDate) {
          showToast('请先选择出生日期');
          return;
        }
        const mainContent = document.getElementById('main-content');
        if (mainContent) {renderZiweiResult(mainContent, birthDate, birthHour, birthGender);}
        break;
      }
      case 'use-example': {
        const questionEl = document.getElementById('quick-question');
        if (questionEl && el.dataset.question) {
          questionEl.value = el.dataset.question;
          questionEl.focus();
        }
        break;
      }
      case 'quick-ask': {
        const questionEl = document.getElementById('quick-question');
        if (!questionEl) {return;}
        const question = questionEl.value.trim();
        if (!question) {
          showToast('请先输入你的问题');
          return;
        }
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
          renderQuickAnswer(mainContent, question);
        }
        break;
      }
      case 'quick-ask-again': {
        navigateTo('quick', false);
        break;
      }
      case 'clear-divination-history':
        if (confirm('确定要清空所有占卜历史记录吗？此操作不可撤销。')) {
          clearDivinationHistory();
          showToast('占卜历史已清空');
          refreshCurrentPage();
        }
        break;
      case 'export-user-data':
        exportUserData();
        break;
      case 'share-user-data':
        void shareUserData();
        break;
      case 'auth-sign-in':
      case 'auth-sign-up':
      case 'auth-sign-out':
        void handleAuthAction(action);
        break;
      case 'generate-ai-reading':
        void handleAiReading(el);
        break;
      case 'open-div-history': {
        const idx = Number.parseInt(el.dataset.index, 10);
        if (isNaN(idx)) {return;}
        const mainContent = document.getElementById('main-content');
        if (mainContent) {renderDivinationHistoryDetail(mainContent, idx);}
        break;
      }
    }
  });

  // Gender toggle radio buttons
  document.addEventListener('click', (e) => {
    const label = e.target.closest('.gender-option');
    if (!label) {return;}
    const group = label.closest('.gender-toggle');
    if (!group) {return;}
    group.querySelectorAll('.gender-option').forEach(l => l.classList.remove('selected'));
    label.classList.add('selected');
  });

  // input 事件委托（搜索框）
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) {return;}
    if (el.dataset.action === 'filter-hexagrams') {
      filterHexagrams();
    }
  });

  // change 事件委托（toggle/select）
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) {return;}
    const action = el.dataset.action;

    switch (action) {
      case 'toggle-theme':
        applyTheme(el.checked ? 'dark' : 'light');
        break;
      case 'toggle-notifications':
        toggleNotifications(el.checked);
        break;
      case 'update-push-time':
        updatePushTime(el.value);
        break;
    }
  });

  // 底部导航
  const bottomNav = document.getElementById('bottom-nav');
  if (bottomNav) {
    bottomNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (!btn) {return;}
      const page = btn.dataset.page;
      if (page) {navigateTo(page);}
    });
  }

  // 详情浮层关闭
  const detailSheet = document.getElementById('detail-sheet');
  if (detailSheet) {
    detailSheet.addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('.sheet-handle')) {
        closeDetail();
      }
    });
  }

  // 触摸涟漪效果
  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.ripple, button, .nav-item, .hexagram-grid-item, .timeline-card, .setting-item');
    if (!target) {return;}

    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    ripple.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    target.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

  // 手势：下拉关闭详情浮层
  let touchStartY = 0;
  if (detailSheet) {
    detailSheet.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    detailSheet.addEventListener('touchmove', (e) => {
      const dy = e.touches[0].clientY - touchStartY;
      if ((dy > 60 && e.target.closest('.sheet-handle')) || (dy > 120 && detailSheet.scrollTop <= 0)) {
        closeDetail();
      }
    }, { passive: true });
  }

  // 键盘事件
  document.addEventListener('keydown', (e) => {
    const actionable = e.target.closest('[data-action][role="button"]');
    if (actionable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      actionable.click();
      return;
    }

    if (e.key === 'Escape') {closeDetail();}
  });

  // 监听 Toast 自定义事件
  window.addEventListener('iching:toast', (e) => {
    if (e.detail && e.detail.message) {
      showToast(e.detail.message);
    }
  });
}
