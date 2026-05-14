/**
 * domainAtoms 单元测试
 *
 * 测试所有领域原子工厂函数、注册函数和幂等性。
 */

import { Atom } from '../../src/atoms/Atom';
import { AtomStore } from '../../src/atoms/AtomStore';
import {
  AtomKeys,
  createDailyResultAtom,
  createDailyReadingAtom,
  createCurrentDateAtom,
  createFavoritesAtom,
  createNotificationSettingsAtom,
  createThemeAtom,
  createDataInitializedAtom,
  createHexagramCacheAtom,
  registerDomainAtoms,
} from '../../src/atoms/domainAtoms';
import type { NotificationSettings } from '../../src/atoms/domainAtoms';

describe('domainAtoms', () => {
  // Create a fresh store for each test
  let store: AtomStore;

  beforeEach(() => {
    AtomStore.resetInstance();
    store = AtomStore.instance;
  });

  afterEach(() => {
    AtomStore.resetInstance();
  });

  describe('AtomKeys', () => {
    it('has all 8 atom keys', () => {
      expect(AtomKeys.DAILY_RESULT).toBe('daily:result');
      expect(AtomKeys.DAILY_READING).toBe('daily:reading');
      expect(AtomKeys.CURRENT_DATE).toBe('app:currentDate');
      expect(AtomKeys.FAVORITES).toBe('user:favorites');
      expect(AtomKeys.NOTIFICATION_SETTINGS).toBe('user:notificationSettings');
      expect(AtomKeys.THEME).toBe('app:theme');
      expect(AtomKeys.DATA_INITIALIZED).toBe('data:initialized');
      expect(AtomKeys.HEXAGRAM_CACHE).toBe('data:hexagramCache');
    });

    it('keys have correct values and count', () => {
      // AtomKeys uses `as const` which is TypeScript-level readonly, not runtime frozen.
      // Verify the keys object has the expected 8 entries with correct values.
      const keys = Object.keys(AtomKeys);
      expect(keys).toHaveLength(8);
      expect(AtomKeys.DAILY_RESULT).toBe('daily:result');
      expect(AtomKeys.HEXAGRAM_CACHE).toBe('data:hexagramCache');
    });
  });

  describe('createDailyResultAtom', () => {
    it('creates an atom with null initial value', () => {
      const atom = createDailyResultAtom();
      expect(atom).toBeInstanceOf(Atom);
      expect(atom.value).toBeNull();
    });

    it('can be set and updated', () => {
      const atom = createDailyResultAtom();
      atom.set(null);
      expect(atom.value).toBeNull();
    });
  });

  describe('createDailyReadingAtom', () => {
    it('creates an atom with null initial value', () => {
      const atom = createDailyReadingAtom();
      expect(atom).toBeInstanceOf(Atom);
      expect(atom.value).toBeNull();
    });
  });

  describe('createCurrentDateAtom', () => {
    it('creates an atom with today date in YYYY-MM-DD format', () => {
      const atom = createCurrentDateAtom();
      const val = atom.value;
      expect(val).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('value matches today', () => {
      const atom = createCurrentDateAtom();
      const today = new Date().toISOString().slice(0, 10);
      expect(atom.value).toBe(today);
    });
  });

  describe('createFavoritesAtom', () => {
    it('creates an atom with empty frozen array', () => {
      const atom = createFavoritesAtom();
      expect(atom.value).toEqual([]);
      expect(Object.isFrozen(atom.value)).toBe(true);
    });

    it('can be updated with new array', () => {
      const atom = createFavoritesAtom();
      atom.set(Object.freeze([1, 2, 3]));
      expect(atom.value).toEqual([1, 2, 3]);
    });
  });

  describe('createNotificationSettingsAtom', () => {
    it('creates an atom with default notification settings', () => {
      const atom = createNotificationSettingsAtom();
      const settings: NotificationSettings = atom.value as NotificationSettings;
      expect(settings.enabled).toBe(true);
      expect(settings.pushTime).toBe('08:00');
      expect(settings.timezone).toBe('Asia/Shanghai');
    });

    it('can be updated with new settings', () => {
      const atom = createNotificationSettingsAtom();
      const newSettings: NotificationSettings = {
        enabled: false,
        pushTime: '09:00',
        timezone: 'America/New_York',
      };
      atom.set(newSettings);
      expect(atom.value).toEqual(newSettings);
    });
  });

  describe('createThemeAtom', () => {
    it('creates an atom with default light theme', () => {
      const atom = createThemeAtom();
      expect(atom.value).toBe('light');
    });

    it('can switch to dark theme', () => {
      const atom = createThemeAtom();
      atom.set('dark');
      expect(atom.value).toBe('dark');
    });

    it('can switch back to light', () => {
      const atom = createThemeAtom();
      atom.set('dark');
      atom.set('light');
      expect(atom.value).toBe('light');
    });
  });

  describe('createDataInitializedAtom', () => {
    it('creates an atom initialized to false', () => {
      const atom = createDataInitializedAtom();
      expect(atom.value).toBe(false);
    });

    it('can be set to true after data loads', () => {
      const atom = createDataInitializedAtom();
      atom.set(true);
      expect(atom.value).toBe(true);
    });
  });

  describe('createHexagramCacheAtom', () => {
    it('creates an atom with empty map', () => {
      const atom = createHexagramCacheAtom();
      expect(atom.value).toBeInstanceOf(Map);
      expect(atom.value.size).toBe(0);
    });

    it('can be updated with cache data', () => {
      const atom = createHexagramCacheAtom();
      const newCache = new Map<string, number>([['2026-01-01', 5]]);
      atom.set(newCache);
      expect(atom.value.get('2026-01-01')).toBe(5);
    });
  });

  describe('registerDomainAtoms', () => {
    it('registers all 8 domain atoms', () => {
      registerDomainAtoms(store);

      expect(store.has(AtomKeys.DAILY_RESULT)).toBe(true);
      expect(store.has(AtomKeys.DAILY_READING)).toBe(true);
      expect(store.has(AtomKeys.CURRENT_DATE)).toBe(true);
      expect(store.has(AtomKeys.FAVORITES)).toBe(true);
      expect(store.has(AtomKeys.NOTIFICATION_SETTINGS)).toBe(true);
      expect(store.has(AtomKeys.THEME)).toBe(true);
      expect(store.has(AtomKeys.DATA_INITIALIZED)).toBe(true);
      expect(store.has(AtomKeys.HEXAGRAM_CACHE)).toBe(true);
    });

    it('all atoms have correct initial values after registration', () => {
      registerDomainAtoms(store);

      expect(store.getValue(AtomKeys.DAILY_RESULT)).toBeNull();
      expect(store.getValue(AtomKeys.DAILY_READING)).toBeNull();
      expect(store.getValue(AtomKeys.CURRENT_DATE)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(store.getValue(AtomKeys.FAVORITES)).toEqual([]);
      expect(store.getValue<NotificationSettings>(AtomKeys.NOTIFICATION_SETTINGS)!.enabled).toBe(true);
      expect(store.getValue(AtomKeys.THEME)).toBe('light');
      expect(store.getValue(AtomKeys.DATA_INITIALIZED)).toBe(false);
      expect(store.getValue(AtomKeys.HEXAGRAM_CACHE)).toBeInstanceOf(Map);
    });

    it('is idempotent — calling twice does not throw', () => {
      registerDomainAtoms(store);

      // Second call should not throw because atoms are already registered
      // and registerDomainAtoms skips already-registered keys
      expect(() => registerDomainAtoms(store)).not.toThrow();
    });

    it('idempotency preserves original atom instances', () => {
      registerDomainAtoms(store);
      const firstAtom = store.get(AtomKeys.THEME);

      registerDomainAtoms(store);
      const secondAtom = store.get(AtomKeys.THEME);

      expect(secondAtom).toBe(firstAtom);
    });

    it('idempotency preserves modified values', () => {
      registerDomainAtoms(store);
      store.setValue(AtomKeys.THEME, 'dark');

      registerDomainAtoms(store);

      // Value should still be 'dark', not reset to 'light'
      expect(store.getValue(AtomKeys.THEME)).toBe('dark');
    });

    it('registerDomainAtoms defaults to AtomStore.instance when no store provided', () => {
      // Reset so we get a fresh singleton
      AtomStore.resetInstance();
      const defaultStore = AtomStore.instance;

      registerDomainAtoms();

      expect(defaultStore.has(AtomKeys.DAILY_RESULT)).toBe(true);
      expect(defaultStore.has(AtomKeys.THEME)).toBe(true);
    });

    it('listKeys contains all 8 keys after registration', () => {
      registerDomainAtoms(store);
      const keys = store.listKeys();

      expect(keys).toContain(AtomKeys.DAILY_RESULT);
      expect(keys).toContain(AtomKeys.DAILY_READING);
      expect(keys).toContain(AtomKeys.CURRENT_DATE);
      expect(keys).toContain(AtomKeys.FAVORITES);
      expect(keys).toContain(AtomKeys.NOTIFICATION_SETTINGS);
      expect(keys).toContain(AtomKeys.THEME);
      expect(keys).toContain(AtomKeys.DATA_INITIALIZED);
      expect(keys).toContain(AtomKeys.HEXAGRAM_CACHE);
    });

    it('subscribed listeners receive updates after registration', () => {
      registerDomainAtoms(store);
      const listener = jest.fn();
      store.subscribe(AtomKeys.THEME, listener);

      store.setValue(AtomKeys.THEME, 'dark');

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith('dark');
    });
  });
});
