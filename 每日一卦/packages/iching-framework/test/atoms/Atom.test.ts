/**
 * Atom 和 DerivedAtom 单元测试
 *
 * 覆盖所有公开方法、边界情况和错误路径。
 */

import { Atom, DerivedAtom } from '../../src/atoms/Atom';

describe('Atom', () => {
  describe('constructor', () => {
    it('initializes with the given value', () => {
      const atom = new Atom<number>(42);
      expect(atom.value).toBe(42);
    });

    it('initializes with null', () => {
      const atom = new Atom<string | null>(null);
      expect(atom.value).toBeNull();
    });

    it('initializes with undefined', () => {
      const atom = new Atom<string | undefined>(undefined);
      expect(atom.value).toBeUndefined();
    });

    it('initializes with an object', () => {
      const obj = { key: 'value' };
      const atom = new Atom<{ key: string }>(obj);
      expect(atom.value).toBe(obj);
    });

    it('initializes with an array', () => {
      const arr = [1, 2, 3] as const;
      const atom = new Atom<readonly number[]>(arr);
      expect(atom.value).toEqual([1, 2, 3]);
    });
  });

  describe('set', () => {
    it('updates value with a direct assignment', () => {
      const atom = new Atom<number>(10);
      atom.set(20);
      expect(atom.value).toBe(20);
    });

    it('updates value with a function updater', () => {
      const atom = new Atom<number>(5);
      atom.set((prev) => prev + 3);
      expect(atom.value).toBe(8);
    });

    it('notifies subscribers when value changes', () => {
      const atom = new Atom<string>('hello');
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set('world');
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith('world');
    });

    it('does NOT notify subscribers when same value is set (Object.is)', () => {
      const atom = new Atom<number>(100);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set(100);
      expect(listener).not.toHaveBeenCalled();
    });

    it('does NOT notify when set via function updater returns same value', () => {
      const atom = new Atom<number>(50);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set((prev) => prev); // returns same value
      expect(listener).not.toHaveBeenCalled();
    });

    it('notifies multiple subscribers', () => {
      const atom = new Atom<number>(0);
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      const listener3 = jest.fn();

      atom.subscribe(listener1);
      atom.subscribe(listener2);
      atom.subscribe(listener3);

      atom.set(1);

      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener1).toHaveBeenCalledWith(1);
      expect(listener2).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledWith(1);
      expect(listener3).toHaveBeenCalledTimes(1);
      expect(listener3).toHaveBeenCalledWith(1);
    });

    it('distinguishes -0 and +0 via Object.is', () => {
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set(-0);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('distinguishes NaN from non-NaN via Object.is', () => {
      const atom = new Atom<number>(0);
      atom.set(NaN);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set(0);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('does NOT notify when NaN is set again via Object.is', () => {
      const atom = new Atom<number>(NaN);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.set(NaN);
      expect(listener).not.toHaveBeenCalled();
    });

    it('works with object values via reference equality', () => {
      const obj1 = { a: 1 };
      const obj2 = { a: 1 }; // different reference
      const atom = new Atom<{ a: number }>(obj1);
      const listener = jest.fn();
      atom.subscribe(listener);

      atom.set(obj1); // same reference
      expect(listener).not.toHaveBeenCalled();

      atom.set(obj2); // different reference
      expect(listener).toHaveBeenCalledTimes(1);
      expect(atom.value).toBe(obj2);
    });

    it('notifies with the current value after set', () => {
      const atom = new Atom<number>(10);
      atom.set(20);
      // verify getter returns updated value
      expect(atom.value).toBe(20);
    });
  });

  describe('reset', () => {
    it('resets to the initial value', () => {
      const atom = new Atom<string>('initial');
      atom.set('changed');
      atom.reset();
      expect(atom.value).toBe('initial');
    });

    it('notifies subscribers when reset changes the value', () => {
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      atom.set(99);
      atom.subscribe(listener);
      atom.reset();
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(0);
    });

    it('does NOT notify subscribers when reset does not change the value', () => {
      const atom = new Atom<number>(42);
      const listener = jest.fn();
      atom.subscribe(listener);
      atom.reset(); // value is still 42
      expect(listener).not.toHaveBeenCalled();
    });

    it('resets to initial value of null', () => {
      const atom = new Atom<string | null>(null);
      atom.set('something');
      atom.reset();
      expect(atom.value).toBeNull();
    });

    it('resets to initial value of an empty array', () => {
      const arr: readonly number[] = Object.freeze([]);
      const atom = new Atom<readonly number[]>(arr);
      atom.set([1, 2, 3]);
      atom.reset();
      expect(atom.value).toBe(arr);
    });
  });

  describe('subscribe', () => {
    it('returns an unsubscribe function', () => {
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      const unsubscribe = atom.subscribe(listener);
      expect(typeof unsubscribe).toBe('function');
    });

    it('unsubscribe removes listener so it is no longer called', () => {
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      const unsubscribe = atom.subscribe(listener);

      unsubscribe();
      atom.set(1);

      expect(listener).not.toHaveBeenCalled();
    });

    it('calling unsubscribe multiple times is safe', () => {
      const atom = new Atom<number>(0);
      const listener = jest.fn();
      const unsubscribe = atom.subscribe(listener);

      unsubscribe();
      unsubscribe();
      unsubscribe();

      atom.set(1);
      expect(listener).not.toHaveBeenCalled();
    });

    it('unsubscribing one listener does not affect others', () => {
      const atom = new Atom<number>(0);
      const listener1 = jest.fn();
      const listener2 = jest.fn();

      const unsub1 = atom.subscribe(listener1);
      atom.subscribe(listener2);

      unsub1();
      atom.set(1);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).toHaveBeenCalledTimes(1);
    });
  });

  describe('subscriberCount', () => {
    it('returns 0 when no listeners are subscribed', () => {
      const atom = new Atom<number>(0);
      expect(atom.subscriberCount).toBe(0);
    });

    it('returns the number of active subscribers', () => {
      const atom = new Atom<number>(0);
      atom.subscribe(jest.fn());
      expect(atom.subscriberCount).toBe(1);

      atom.subscribe(jest.fn());
      expect(atom.subscriberCount).toBe(2);
    });

    it('decreases after unsubscribe', () => {
      const atom = new Atom<number>(0);
      const unsub = atom.subscribe(jest.fn());
      atom.subscribe(jest.fn());
      expect(atom.subscriberCount).toBe(2);

      unsub();
      expect(atom.subscriberCount).toBe(1);
    });

    it('returns 0 after clearListeners', () => {
      const atom = new Atom<number>(0);
      atom.subscribe(jest.fn());
      atom.subscribe(jest.fn());
      atom.clearListeners();
      expect(atom.subscriberCount).toBe(0);
    });
  });

  describe('clearListeners', () => {
    it('removes all listeners', () => {
      const atom = new Atom<number>(0);
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      atom.subscribe(listener1);
      atom.subscribe(listener2);

      atom.clearListeners();
      atom.set(1);

      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).not.toHaveBeenCalled();
    });

    it('sets subscriberCount to 0', () => {
      const atom = new Atom<number>(0);
      atom.subscribe(jest.fn());
      atom.clearListeners();
      expect(atom.subscriberCount).toBe(0);
    });

    it('is safe to call on atom with no listeners', () => {
      const atom = new Atom<number>(0);
      expect(() => atom.clearListeners()).not.toThrow();
    });
  });

  describe('subscriber error isolation', () => {
    it('other listeners still receive notifications when one throws', () => {
      const atom = new Atom<number>(0);
      const badListener = jest.fn().mockImplementation(() => {
        throw new Error('subscriber error');
      });
      const goodListener = jest.fn();

      atom.subscribe(badListener);
      atom.subscribe(goodListener);

      atom.set(1);

      expect(badListener).toHaveBeenCalledTimes(1);
      expect(goodListener).toHaveBeenCalledTimes(1);
      expect(goodListener).toHaveBeenCalledWith(1);
    });
  });

  describe('immutability of value', () => {
    it('returns a snapshot, not a live reference for primitives', () => {
      const atom = new Atom<number>(10);
      const v = atom.value;
      atom.set(20);
      expect(v).toBe(10); // old snapshot unchanged
    });
  });
});

describe('DerivedAtom', () => {
  describe('constructor', () => {
    it('derives initial value from source atom', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);

      expect(derived.value.value).toBe(10);
    });

    it('auto-updates when source changes', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);

      source.set(10);
      expect(derived.value.value).toBe(20);
    });

    it('passes correct source value to derive function', () => {
      const source = new Atom<string>('hello');
      const deriveFn = jest.fn((v: string) => v.toUpperCase());
      const derived = new DerivedAtom(source, deriveFn);

      expect(deriveFn).toHaveBeenCalledWith('hello');
      expect(derived.value.value).toBe('HELLO');

      source.set('world');
      expect(deriveFn).toHaveBeenCalledWith('world');
      expect(derived.value.value).toBe('WORLD');
    });

    it('works with complex derived types', () => {
      const source = new Atom<number>(3);
      const derived = new DerivedAtom(source, (v) => ({ squared: v * v, cubed: v * v * v }));

      expect(derived.value.value).toEqual({ squared: 9, cubed: 27 });

      source.set(4);
      expect(derived.value.value).toEqual({ squared: 16, cubed: 64 });
    });

    it('does not update derived when source set with same value', () => {
      const source = new Atom<number>(7);
      const deriveFn = jest.fn((v: number) => v + 1);
      new DerivedAtom(source, deriveFn);

      deriveFn.mockClear();
      source.set(7); // same value, no notification
      expect(deriveFn).not.toHaveBeenCalled();
    });
  });

  describe('destroy', () => {
    it('disconnects from source so derived no longer updates', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);

      derived.destroy();
      source.set(10);

      // Derived should still have old value
      expect(derived.value.value).toBe(10);
    });

    it('is safe to call destroy multiple times', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);

      derived.destroy();
      derived.destroy();
      derived.destroy();

      source.set(10);
      expect(derived.value.value).toBe(10);
    });

    it('does not affect the source atom after destroy', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);
      derived.destroy();

      const sourceListener = jest.fn();
      source.subscribe(sourceListener);
      source.set(99);

      // Source listener still works
      expect(sourceListener).toHaveBeenCalledTimes(1);
    });

    it('derived atom can still be used independently after destroy', () => {
      const source = new Atom<number>(5);
      const derived = new DerivedAtom(source, (v) => v * 2);
      derived.destroy();

      // The derived value atom still functions independently
      derived.value.set(999);
      expect(derived.value.value).toBe(999);
    });
  });

  describe('chained derivation', () => {
    it('supports chaining derived atoms', () => {
      const source = new Atom<number>(2);
      const derived1 = new DerivedAtom(source, (v) => v * 3);       // 6
      const derived2 = new DerivedAtom(derived1.value, (v) => v + 1); // 7

      expect(derived2.value.value).toBe(7);

      source.set(3);
      expect(derived2.value.value).toBe(10); // 3*3+1
    });

    it('destroying intermediate breaks the chain', () => {
      const source = new Atom<number>(2);
      const derived1 = new DerivedAtom(source, (v) => v * 3);
      const derived2 = new DerivedAtom(derived1.value, (v) => v + 1);

      derived1.destroy();
      source.set(5);

      // derived1 stopped updating, so derived2 has old calc
      expect(derived2.value.value).toBe(7); // still 2*3+1
    });
  });

  describe('multiple derived from same source', () => {
    it('all update independently when source changes', () => {
      const source = new Atom<number>(10);

      const double = new DerivedAtom(source, (v) => v * 2);
      const triple = new DerivedAtom(source, (v) => v * 3);
      const square = new DerivedAtom(source, (v) => v * v);

      source.set(5);

      expect(double.value.value).toBe(10);
      expect(triple.value.value).toBe(15);
      expect(square.value.value).toBe(25);
    });

    it('destroying one does not affect others', () => {
      const source = new Atom<number>(10);
      const double = new DerivedAtom(source, (v) => v * 2);
      const triple = new DerivedAtom(source, (v) => v * 3);

      double.destroy();
      source.set(5);

      expect(double.value.value).toBe(20); // not updated
      expect(triple.value.value).toBe(15); // updated
    });
  });
});
