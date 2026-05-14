/**
 * 客户画像引擎 — 验证逻辑（纯函数）
 * Profile engine — validation logic (pure functions)
 */

/** 验证显示名称 */
export function validateDisplayName(name: string): { readonly valid: boolean; readonly error?: string } {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: '显示名称不能为空' };
  }
  if (trimmed.length > 30) {
    return { valid: false, error: '显示名称不能超过30个字符' };
  }
  if (/[<>"';&]/.test(trimmed)) {
    return { valid: false, error: '显示名称包含不允许的字符' };
  }
  return { valid: true };
}

/** 验证偏好设置对象 */
export function validatePreferences(prefs: Record<string, unknown>): { readonly valid: boolean; readonly error?: string } {
  const allowedKeys = new Set(['theme', 'notificationsEnabled', 'pushTime', 'language']);
  const validThemes = new Set(['light', 'dark']);
  const validLanguages = new Set(['zh-CN', 'en']);

  for (const [key, value] of Object.entries(prefs)) {
    if (!allowedKeys.has(key)) {
      return { valid: false, error: `未知的偏好键: ${key}` };
    }

    switch (key) {
      case 'theme':
        if (typeof value !== 'string' || !validThemes.has(value)) {
          return { valid: false, error: '主题值无效' };
        }
        break;
      case 'notificationsEnabled':
        if (typeof value !== 'boolean') {
          return { valid: false, error: '通知设置值无效' };
        }
        break;
      case 'pushTime':
        if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) {
          return { valid: false, error: '推送时间格式无效（应为 HH:mm）' };
        }
        break;
      case 'language':
        if (typeof value !== 'string' || !validLanguages.has(value)) {
          return { valid: false, error: '语言值无效' };
        }
        break;
    }
  }

  return { valid: true };
}
