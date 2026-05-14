/**
 * UI 模块入口
 * 重新导出所有 UI 函数，供 main.js 和 events.js 使用
 */

// App Shell
export { buildAppShell, updateStatusTime } from './appShell.js';

// Router
export { registerPage, navigateTo, refreshCurrentPage } from './router.js';

// Components
export { buildYaoLines, hexagramGridItem, animateCompass, openDetail, closeDetail, showToast, filterHexagrams } from './components.js';

// Pages
export { renderTodayPage } from './pages/today.js';
export { renderHistoryPage } from './pages/history.js';
export { renderBrowsePage } from './pages/browse.js';
export { renderSettingsPage } from './pages/settings.js';
export {
  renderDivinationHub,
  renderBaziPage, renderBaziResult,
  renderTarotPage, renderTarotReading,
  renderZiweiPage, renderZiweiResult,
  renderQuickAskPage, renderQuickAnswer,
  renderDivinationHistory, renderDivinationHistoryDetail,
} from './pages/divination.js';
