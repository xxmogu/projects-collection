/**
 * 页面: 个人设置
 * 从 ui.js 拆分: renderSettingsPage
 */

import { state } from '../../modules/state.js';
import { getAuthState } from '../../modules/auth.js';
import { getHexagramByIndex } from '../../modules/data.js';
import { hexagramSymbol } from '../../modules/utils.js';
import { html, render } from '../safeDom.js';

export function renderSettingsPage(container) {
  const h = getHexagramByIndex(state.todayIndex || 1);
  const auth = getAuthState();
  const profileLabel = !auth.configured
    ? '本地模式'
    : auth.isAnonymous
      ? '游客账号'
      : auth.email || '已登录账号';
  const syncLabel = auth.configured
    ? (auth.lastError || '云端同步已启用')
    : '配置 Supabase 后启用账号与云同步';

  render(container, html`
    <div class="page page-settings">
      <header class="page-header"><h1 class="header-title">账号与设置</h1></header>
      <div class="profile-card">
        <div class="avatar">${hexagramSymbol(h.i)}</div>
        <div class="profile-info">
          <strong>${profileLabel}</strong>
          <span>${syncLabel}</span>
        </div>
      </div>
      <div class="settings-group">
        <h3 class="section-label">账号</h3>
        ${auth.configured ? html`
          <div class="account-panel card-section">
            <div class="auth-status-row">
              <span class="auth-status ${auth.isAnonymous ? 'auth-status-guest' : 'auth-status-user'}">${auth.isAnonymous ? '游客' : '已登录'}</span>
              <span class="auth-user-id">${auth.email || auth.userId || '匿名会话'}</span>
            </div>
            <div class="auth-form-grid">
              <label class="form-group">
                <span class="form-label">邮箱</span>
                <input type="email" class="form-input" id="auth-email" autocomplete="email" placeholder="you@example.com">
              </label>
              <label class="form-group">
                <span class="form-label">密码</span>
                <input type="password" class="form-input" id="auth-password" autocomplete="current-password" placeholder="至少 6 位">
              </label>
            </div>
            <div class="auth-actions">
              <button class="btn-primary" data-action="auth-sign-in">登录</button>
              <button class="btn-secondary" data-action="auth-sign-up">${auth.isAnonymous ? '升级游客账号' : '注册新账号'}</button>
              ${auth.isAnonymous ? '' : html`<button class="btn-secondary" data-action="auth-sign-out">退出</button>`}
            </div>
            ${auth.lastError ? html`<p class="auth-error">${auth.lastError}</p>` : ''}
          </div>
        ` : html`
          <div class="setting-item">
            <div class="setting-left">
              <span class="setting-icon">☁</span>
              <div><strong>账号系统未启用</strong><p class="setting-desc">请配置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY</p></div>
            </div>
          </div>
        `}
      </div>
      <div class="settings-group">
        <h3 class="section-label">外观</h3>
        <div class="setting-item">
          <div class="setting-left">
            <span class="setting-icon">🌙</span>
            <div><strong>深色模式</strong><p class="setting-desc">切换深色/浅色主题</p></div>
          </div>
          <label class="switch">
            <input type="checkbox" id="theme-toggle" aria-label="深色模式" data-action="toggle-theme" ${state.theme === 'dark' ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </div>
      </div>
      <div class="settings-group">
        <h3 class="section-label">通知</h3>
        <div class="setting-item">
          <div class="setting-left">
            <span class="setting-icon">🔔</span>
            <div><strong>每日推送</strong><p class="setting-desc">每天早上收到今日卦象提醒</p></div>
          </div>
          <label class="switch">
            <input type="checkbox" id="notif-toggle" aria-label="每日推送" data-action="toggle-notifications" ${state.notificationsEnabled ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
        </div>
        <div class="setting-item">
          <div class="setting-left">
            <span class="setting-icon">🕐</span>
            <div><strong>推送时间</strong><p class="setting-desc">每日推送提醒时间</p></div>
          </div>
          <input type="time" class="time-input" id="push-time-input" aria-label="推送时间" data-action="update-push-time" value="${state.pushTime}">
        </div>
      </div>
      <div class="settings-group">
        <h3 class="section-label">收藏</h3>
        <div class="setting-item" role="button" tabindex="0" aria-label="查看我的收藏" data-action="nav" data-page="history">
          <div class="setting-left">
            <span class="setting-icon">⭐</span>
            <div><strong>我的收藏</strong><p class="setting-desc">已收藏 ${state.favorites.length} 个卦象</p></div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </div>
      </div>
      <div class="settings-group">
        <h3 class="section-label">数据</h3>
        <div class="setting-item" role="button" tabindex="0" aria-label="导出数据" data-action="export-user-data">
          <div class="setting-left">
            <span class="setting-icon">⇩</span>
            <div><strong>导出数据</strong><p class="setting-desc">导出收藏、历史记录与占卜记录</p></div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M12 5v14"/><path d="M19 12l-7 7-7-7"/></svg>
        </div>
        <div class="setting-item" role="button" tabindex="0" aria-label="分享数据" data-action="share-user-data">
          <div class="setting-left">
            <span class="setting-icon">↗</span>
            <div><strong>分享数据</strong><p class="setting-desc">调用系统分享；不支持时自动下载</p></div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-on-surface-variant)" stroke-width="2"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>
        </div>
      </div>
      <div class="settings-group">
        <h3 class="section-label">关于</h3>
        <div class="setting-item">
          <div class="setting-left">
            <span class="setting-icon">📿</span>
            <div><strong>周易每日一卦</strong><p class="setting-desc">版本 1.1.0</p></div>
          </div>
        </div>
      </div>
    </div>
  `);
}
