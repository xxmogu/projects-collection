const EXPORT_SCHEMA_VERSION = 1;
const APP_VERSION = '1.1.0';

function copyArray(value) {
  return Array.isArray(value) ? value.map((item) => structuredCloneSafe(item)) : [];
}

function structuredCloneSafe(value) {
  if (typeof structuredClone === 'function') {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}

export function normalizeUserState(snapshot = {}) {
  return {
    theme: typeof snapshot.theme === 'string' ? snapshot.theme : 'light',
    favorites: copyArray(snapshot.favorites),
    history: copyArray(snapshot.history),
    divinationHistory: copyArray(snapshot.divinationHistory),
    notificationsEnabled: snapshot.notificationsEnabled !== false,
    pushTime: typeof snapshot.pushTime === 'string' ? snapshot.pushTime : '08:00',
  };
}

export function buildUserDataExport(snapshot, exportedAt = new Date().toISOString()) {
  const data = normalizeUserState(snapshot);
  return {
    schemaVersion: EXPORT_SCHEMA_VERSION,
    app: 'yilan',
    appVersion: APP_VERSION,
    exportedAt,
    totals: {
      favorites: data.favorites.length,
      history: data.history.length,
      divinationHistory: data.divinationHistory.length,
    },
    data,
  };
}

export function serializeUserDataExport(payload) {
  return JSON.stringify(payload, null, 2);
}

export function makeUserDataExportFileName(date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  return `yilan-data-${day}.json`;
}

export function downloadUserDataExport(payload) {
  const blob = new Blob([serializeUserDataExport(payload)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = makeUserDataExportFileName(new Date(payload.exportedAt));
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function shareUserDataExport(payload) {
  const text = serializeUserDataExport(payload);
  const fileName = makeUserDataExportFileName(new Date(payload.exportedAt));

  if (typeof File === 'function' && navigator.canShare) {
    const file = new File([text], fileName, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: '易览数据导出',
        text: '易览历史记录与收藏数据',
        files: [file],
      });
      return 'shared';
    }
  }

  if (navigator.share) {
    await navigator.share({
      title: '易览数据导出',
      text,
    });
    return 'shared';
  }

  downloadUserDataExport(payload);
  return 'downloaded';
}
