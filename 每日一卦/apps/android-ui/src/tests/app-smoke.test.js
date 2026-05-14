import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadHexagramData, isDataInitialized, listAllHexagrams, getHexagramByIndex } from '../js/modules/data.js';
import { getDailyHexagramIndex } from '../js/modules/utils.js';
import { generateQuickAnswer } from '../js/modules/tarot.js';
import { calculateZiwei } from '../js/modules/ziwei.js';
import {
  buildUserDataExport,
  makeUserDataExportFileName,
  normalizeUserState,
  serializeUserDataExport,
} from '../js/modules/userData.js';
import { LocalStorageBackend } from '../lib/LocalStorageBackend';

function createMemoryLocalStorage() {
  const store = new Map();
  return {
    get length() { return store.size; },
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => { store.set(key, String(value)); },
    removeItem: (key) => { store.delete(key); },
    key: (index) => Array.from(store.keys())[index] ?? null,
    clear: () => { store.clear(); },
  };
}

describe('android-ui smoke', () => {
  it('uses the Meihua Yishu daily hexagram algorithm', () => {
    expect(getDailyHexagramIndex('2024-01-01')).toBe(35);
    expect(getDailyHexagramIndex('2024-01-02')).toBe(34);
    expect(getDailyHexagramIndex('2024-03-04')).toBe(63);
  });

  it('initializes shared I Ching data through the workspace package', async () => {
    await loadHexagramData();

    expect(isDataInitialized()).toBe(true);
    expect(listAllHexagrams()).toHaveLength(64);
    expect(getHexagramByIndex(1)?.nc).toBe('乾为天');
  });

  it('returns display-ready quick answer fields', () => {
    const answer = generateQuickAnswer('近期的感情运势怎么样？');

    expect(answer.icon).toBeTruthy();
    expect(answer.meaning).toBeTruthy();
    expect(answer.detail).toBeTruthy();
    expect(answer.tag).toContain('感情');
  });

  it('returns display-ready ziwei advice aliases', () => {
    const result = calculateZiwei('1992-05-10', '9', 'female');

    expect(result.summary).toBeTruthy();
    expect(result.career).toBeTruthy();
    expect(result.wealth).toBeTruthy();
    expect(result.careerAdvice).toBe(result.career);
    expect(result.wealthAdvice).toBe(result.wealth);
  });

  it('builds exportable user data payloads', () => {
    const payload = buildUserDataExport({
      theme: 'dark',
      favorites: [1, 2],
      history: [{ date: '2026-05-11', index: 1, name: '乾' }],
      divinationHistory: [{ type: 'quick', data: { question: 'test' } }],
      notificationsEnabled: false,
      pushTime: '07:30',
    }, '2026-05-11T00:00:00.000Z');

    expect(payload.schemaVersion).toBe(1);
    expect(payload.totals.favorites).toBe(2);
    expect(payload.data.notificationsEnabled).toBe(false);
    expect(serializeUserDataExport(payload)).toContain('"favorites"');
    expect(makeUserDataExportFileName(new Date(payload.exportedAt))).toBe('yilan-data-2026-05-11.json');
  });

  it('normalizes missing user data fields', () => {
    const normalized = normalizeUserState({});

    expect(normalized.theme).toBe('light');
    expect(normalized.favorites).toEqual([]);
    expect(normalized.notificationsEnabled).toBe(true);
  });

  it('keeps service worker offline navigation support in place', () => {
    const swSource = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

    expect(swSource).toContain('PRECACHE_URLS');
    expect(swSource).toContain('handleNavigation');
    expect(swSource).toContain('RUNTIME_CACHE_NAME');
    expect(swSource).toContain("event.request.mode === 'navigate'");
  });

  it('implements the local IStorageBackend contract', async () => {
    const originalLocalStorage = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: createMemoryLocalStorage(),
    });

    try {
      const backend = new LocalStorageBackend('test:');
      await backend.save('state:favorites', { items: [1, 2] });

      expect(await backend.exists('state:favorites')).toBe(true);
      expect(await backend.load('state:favorites')).toEqual({ items: [1, 2] });
      expect(await backend.listKeys('state:')).toEqual(['state:favorites']);

      await backend.delete('state:favorites');
      expect(await backend.exists('state:favorites')).toBe(false);
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: originalLocalStorage,
      });
    }
  });
});
