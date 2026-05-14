/**
 * AtomStore 单元测试
 *
 * 测试单例模式、CRUD、懒加载、批量操作、测试隔离。
 */

import { Atom } from '../../src/atoms/Atom';
import { AtomStore } from '../../src/atoms/AtomStore';

describe('AtomStore', () => {
  // Ensure test isolation by resetting the singleton before each test
  beforeEach(() => {
    AtomStore.resetInstance();
  });

  afterEach(() => {
    AtomStore.resetInstance();
  });

  describe('singleton', () => {
    it('returns the same instance on multiple accesses', () => {
      const store1 = AtomStore.instance;
      const store2 = AtomStore.instance;
      expect(store1).toBe(store2);
    });

    it('resetInstance creates a new instance', () => {
      const store1 = AtomStore.instance;
      AtomStore.resetInstance();
      const store2 = AtomStore.instance;
      expect(store1).not.toBe(store2);
    });
  });

  describe('register', () => {
    it('registers an atom by key', () => {
      const store = AtomStore.instance;
      const atom = new Atom<number>(42);
      store.register('test:num', atom);
      expect(store.has('test:num')).toBe(true);
    });

    it('throws when registering a duplicate key', () => {
      const store = AtomStore.instance;
      const atom1 = new Atom<number>(1);
      const atom2 = new Atom<number>(2);

      store.register('dup', atom1);
      expect(() => store.register('dup', atom2)).toThrow(
        'Atom "dup" already registered. Use replace() to override.'
      );
    });

    it('does NOT throw when registering different keys', () => {
      const store = AtomStore.instance;
      store.register('key1', new Atom<number>(1));
      store.register('key2', new Atom<string>('hello'));
      expect(store.has('key1')).toBe(true);
      expect(store.has('key2')).toBe(true);
    });

    it('allows registration with null value in atom', () => {
      const store = AtomStore.instance;
      const atom = new Atom<string | null>(null);
      store.register('nullable', atom);
      expect(store.getValue('nullable')).toBeNull();
    });
  });

  describe('registerLazy', () => {
    it('registers a lazy factory without initializing', () => {
      const store = AtomStore.instance;
      const factory = jest.fn(() => new Atom<number>(99));
      store.registerLazy<number>('lazy:num', factory);

      expect(store.has('lazy:num')).toBe(true);
      expect(factory).not.toHaveBeenCalled();
    });

    it('initializes the atom on first get', () => {
      const store = AtomStore.instance;
      const factory = jest.fn(() => new Atom<number>(99));
      store.registerLazy<number>('lazy:num', factory);

      const atom = store.get<number>('lazy:num');

      expect(factory).toHaveBeenCalledTimes(1);
      expect(atom).not.toBeNull();
      expect(atom!.value).toBe(99);
    });

    it('subsequent gets return the same initialized atom', () => {
      const store = AtomStore.instance;
      let callCount = 0;
      store.registerLazy<number>('lazy:num', () => {
        callCount++;
        return new Atom<number>(callCount);
      });

      const atom1 = store.get<number>('lazy:num');
      const atom2 = store.get<number>('lazy:num');

      expect(atom1).toBe(atom2);
      expect(atom1!.value).toBe(1);
    });

    it('getValue triggers lazy initialization', () => {
      const store = AtomStore.instance;
      const factory = jest.fn(() => new Atom<number>(77));
      store.registerLazy<number>('lazy:val', factory);

      const val = store.getValue<number>('lazy:val');

      expect(factory).toHaveBeenCalledTimes(1);
      expect(val).toBe(77);
    });

    it('lazy key appears in listKeys before initialization', () => {
      const store = AtomStore.instance;
      store.registerLazy<number>('lazy:future', () => new Atom<number>(1));
      expect(store.listKeys()).toContain('lazy:future');
    });
  });

  describe('replace', () => {
    it('replaces an existing atom', () => {
      const store = AtomStore.instance;
      const oldAtom = new Atom<number>(10);
      const newAtom = new Atom<number>(20);

      store.register('replaceMe', oldAtom);
      store.replace('replaceMe', newAtom);

      expect(store.get<number>('replaceMe')).toBe(newAtom);
      expect(store.getValue<number>('replaceMe')).toBe(20);
    });

    it('silently creates entry when key does not exist (Map.set behavior)', () => {
      const store = AtomStore.instance;
      store.replace('brandNew', new Atom<number>(999));
      expect(store.has('brandNew')).toBe(true);
      expect(store.getValue<number>('brandNew')).toBe(999);
    });
  });

  describe('get', () => {
    it('returns the registered atom', () => {
      const store = AtomStore.instance;
      const atom = new Atom<string>('test');
      store.register('str', atom);

      const retrieved = store.get<string>('str');
      expect(retrieved).toBe(atom);
    });

    it('returns null for unregistered key', () => {
      const store = AtomStore.instance;
      expect(store.get('unknown')).toBeNull();
    });

    it('returns correctly typed atom', () => {
      const store = AtomStore.instance;
      const atom = new Atom<{ x: number; y: number }>({ x: 1, y: 2 });
      store.register('point', atom);

      const retrieved = store.get<{ x: number; y: number }>('point');
      expect(retrieved!.value).toEqual({ x: 1, y: 2 });
    });
  });

  describe('getValue', () => {
    it('returns the atom value directly', () => {
      const store = AtomStore.instance;
      store.register('num', new Atom<number>(55));
      expect(store.getValue<number>('num')).toBe(55);
    });

    it('returns null for unregistered key', () => {
      const store = AtomStore.instance;
      expect(store.getValue('ghost')).toBeNull();
    });

    it('returns null when atom value is null', () => {
      const store = AtomStore.instance;
      store.register('nil', new Atom<string | null>(null));
      expect(store.getValue('nil')).toBeNull();
    });
  });

  describe('setValue', () => {
    it('sets the value of a registered atom', () => {
      const store = AtomStore.instance;
      store.register('count', new Atom<number>(0));
      store.setValue<number>('count', 10);
      expect(store.getValue<number>('count')).toBe(10);
    });

    it('supports function updater', () => {
      const store = AtomStore.instance;
      store.register('count', new Atom<number>(5));
      store.setValue<number>('count', (prev) => prev * 2);
      expect(store.getValue<number>('count')).toBe(10);
    });

    it('throws when key is not registered', () => {
      const store = AtomStore.instance;
      expect(() => store.setValue('noexist', 1)).toThrow(
        'Atom "noexist" not registered.'
      );
    });

    it('notifies subscribers when value changes', () => {
      const store = AtomStore.instance;
      store.register('topic', new Atom<string>('old'));
      const listener = jest.fn();
      store.subscribe<string>('topic', listener);

      store.setValue<string>('topic', 'new');
      expect(listener).toHaveBeenCalledWith('new');
    });

    it('does NOT notify when same value is set', () => {
      const store = AtomStore.instance;
      store.register('topic', new Atom<number>(50));
      const listener = jest.fn();
      store.subscribe<number>('topic', listener);

      store.setValue<number>('topic', 50);
      expect(listener).not.toHaveBeenCalled();
    });
  });

  describe('has', () => {
    it('returns true for registered atoms', () => {
      const store = AtomStore.instance;
      store.register('exists', new Atom<boolean>(true));
      expect(store.has('exists')).toBe(true);
    });

    it('returns true for lazy-registered keys', () => {
      const store = AtomStore.instance;
      store.registerLazy<number>('lazy', () => new Atom<number>(1));
      expect(store.has('lazy')).toBe(true);
    });

    it('returns false for unregistered keys', () => {
      const store = AtomStore.instance;
      expect(store.has('nothing')).toBe(false);
    });
  });

  describe('unregister', () => {
    it('removes a registered atom', () => {
      const store = AtomStore.instance;
      store.register('removeMe', new Atom<number>(1));
      store.unregister('removeMe');
      expect(store.has('removeMe')).toBe(false);
    });

    it('removes a lazy factory', () => {
      const store = AtomStore.instance;
      store.registerLazy<number>('lazyRemove', () => new Atom<number>(1));
      store.unregister('lazyRemove');
      expect(store.has('lazyRemove')).toBe(false);
    });

    it('is safe to call on non-existent key', () => {
      const store = AtomStore.instance;
      expect(() => store.unregister('noSuchKey')).not.toThrow();
    });
  });

  describe('subscribe', () => {
    it('returns unsubscribe function and listener receives updates', () => {
      const store = AtomStore.instance;
      store.register('sub', new Atom<number>(0));
      const listener = jest.fn();

      const unsub = store.subscribe<number>('sub', listener);
      store.setValue<number>('sub', 5);

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(5);
      expect(typeof unsub).toBe('function');
    });

    it('unsubscribe stops notifications', () => {
      const store = AtomStore.instance;
      store.register('sub', new Atom<number>(0));
      const listener = jest.fn();

      const unsub = store.subscribe<number>('sub', listener);
      unsub();
      store.setValue<number>('sub', 99);

      expect(listener).not.toHaveBeenCalled();
    });

    it('throws when subscribing to unregistered key', () => {
      const store = AtomStore.instance;
      expect(() => store.subscribe('ghost', jest.fn())).toThrow(
        'Atom "ghost" not registered.'
      );
    });
  });

  describe('listKeys', () => {
    it('returns all registered and lazy keys', () => {
      const store = AtomStore.instance;
      store.register('a', new Atom<number>(1));
      store.register('b', new Atom<number>(2));
      store.registerLazy<number>('c', () => new Atom<number>(3));

      const keys = store.listKeys();
      expect(keys).toContain('a');
      expect(keys).toContain('b');
      expect(keys).toContain('c');
    });

    it('returns empty array when store is empty', () => {
      const store = AtomStore.instance;
      expect(store.listKeys()).toEqual([]);
    });

    it('does not include unregistered keys', () => {
      const store = AtomStore.instance;
      store.register('temp', new Atom<number>(1));
      store.unregister('temp');
      expect(store.listKeys()).not.toContain('temp');
    });
  });

  describe('resetAll', () => {
    it('resets all atoms to their initial values', () => {
      const store = AtomStore.instance;
      store.register('a', new Atom<number>(10));
      store.register('b', new Atom<string>('init'));

      store.setValue<number>('a', 999);
      store.setValue<string>('b', 'changed');

      store.resetAll();

      expect(store.getValue<number>('a')).toBe(10);
      expect(store.getValue<string>('b')).toBe('init');
    });

    it('does not throw when store is empty', () => {
      const store = AtomStore.instance;
      expect(() => store.resetAll()).not.toThrow();
    });
  });

  describe('clear', () => {
    it('removes all atoms and lazy factories', () => {
      const store = AtomStore.instance;
      store.register('a', new Atom<number>(1));
      store.registerLazy<number>('b', () => new Atom<number>(2));

      store.clear();

      expect(store.has('a')).toBe(false);
      expect(store.has('b')).toBe(false);
      expect(store.listKeys()).toEqual([]);
    });

    it('clears listeners on all atoms', () => {
      const store = AtomStore.instance;
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      atom.subscribe(listener);
      store.register('a', atom);

      store.clear();
      atom.set(100);

      // Listener was cleared
      expect(listener).not.toHaveBeenCalled();
    });

    it('does not throw when store is already empty', () => {
      const store = AtomStore.instance;
      expect(() => store.clear()).not.toThrow();
    });
  });

  describe('test isolation', () => {
    it('resetInstance provides a fresh isolated store', () => {
      const store1 = AtomStore.instance;
      store1.register('shared', new Atom<number>(1));

      AtomStore.resetInstance();

      const store2 = AtomStore.instance;
      expect(store2.has('shared')).toBe(false);
    });
  });
});
