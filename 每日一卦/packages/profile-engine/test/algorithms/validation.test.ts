/**
 * profile validation 单元测试
 */

import { validateDisplayName, validatePreferences } from '../../src/algorithms/validation';

describe('validateDisplayName', () => {
  it('accepts valid name', () => {
    expect(validateDisplayName('张三')).toEqual({ valid: true });
  });

  it('accepts name with spaces', () => {
    expect(validateDisplayName('  张三  ')).toEqual({ valid: true });
  });

  it('rejects empty name', () => {
    const result = validateDisplayName('');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('不能为空');
  });

  it('rejects whitespace-only name', () => {
    const result = validateDisplayName('   ');
    expect(result.valid).toBe(false);
  });

  it('rejects name exceeding 30 chars', () => {
    const result = validateDisplayName('a'.repeat(31));
    expect(result.valid).toBe(false);
    expect(result.error).toContain('30');
  });

  it('accepts name exactly 30 chars', () => {
    expect(validateDisplayName('a'.repeat(30))).toEqual({ valid: true });
  });

  it('rejects name with HTML-like chars', () => {
    const result = validateDisplayName('<script>alert(1)</script>');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('不允许');
  });

  it('rejects name with quotes', () => {
    expect(validateDisplayName('test"name').valid).toBe(false);
  });
});

describe('validatePreferences', () => {
  it('accepts valid preferences', () => {
    expect(validatePreferences({ theme: 'dark', notificationsEnabled: true, pushTime: '08:00', language: 'zh-CN' }))
      .toEqual({ valid: true });
  });

  it('rejects unknown key', () => {
    const result = validatePreferences({ unknown: 'value' });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('未知');
  });

  it('rejects invalid theme value', () => {
    const result = validatePreferences({ theme: 'blue' });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('主题');
  });

  it('rejects non-boolean notifications', () => {
    const result = validatePreferences({ notificationsEnabled: 'yes' });
    expect(result.valid).toBe(false);
  });

  it('rejects invalid push time format', () => {
    const result = validatePreferences({ pushTime: '25:00' });
    expect(result.valid).toBe(false);
    expect(result.error).toContain('HH:mm');
  });

  it('rejects invalid language', () => {
    const result = validatePreferences({ language: 'jp' });
    expect(result.valid).toBe(false);
  });

  it('accepts empty preferences object', () => {
    expect(validatePreferences({})).toEqual({ valid: true });
  });
});
