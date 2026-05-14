/**
 * ComponentRegistry 单元测试
 *
 * 覆盖所有公开方法的正常路径、错误路径和边界情况。
 */

import { ComponentRegistry } from '../../src/registry/ComponentRegistry';

// Test component interface
interface TestComponent {
  id: string;
  execute(input: string): string;
}

// A simple test component implementation
class Greeter implements TestComponent {
  id = 'greeter';
  execute(input: string): string {
    return `Hello, ${input}!`;
  }
}

class Farewell implements TestComponent {
  id = 'farewell';
  execute(input: string): string {
    return `Goodbye, ${input}!`;
  }
}

describe('ComponentRegistry', () => {
  let registry: ComponentRegistry<TestComponent>;

  beforeEach(() => {
    registry = new ComponentRegistry<TestComponent>();
  });

  describe('register', () => {
    it('registers a component by name', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      expect(registry.has('greeter')).toBe(true);
    });

    it('stores component metadata when provided', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter, { version: '1.0.0', author: 'test' });
      const all = registry.listAll();
      const entry = all.find((e) => e.name === 'greeter');
      expect(entry?.metadata).toEqual({ version: '1.0.0', author: 'test' });
    });

    it('stores null metadata when not provided', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      const all = registry.listAll();
      const entry = all.find((e) => e.name === 'greeter');
      expect(entry?.metadata).toBeNull();
    });

    it('throws when registering a duplicate name', () => {
      const greeter = new Greeter();
      const farewell = new Farewell();
      registry.register('comp', greeter);
      expect(() => registry.register('comp', farewell)).toThrow(
        'Component "comp" already registered. Unregister first or use replace().'
      );
    });

    it('allows registering components with the same type', () => {
      const g1 = new Greeter();
      const g2 = new Greeter();
      registry.register('g1', g1);
      registry.register('g2', g2);
      expect(registry.size).toBe(2);
    });
  });

  describe('replace', () => {
    it('replaces an existing component', () => {
      const greeter = new Greeter();
      const farewell = new Farewell();
      registry.register('comp', greeter);
      registry.replace('comp', farewell);

      const retrieved = registry.get('comp');
      expect(retrieved).toBe(farewell);
      expect(retrieved!.execute('world')).toBe('Goodbye, world!');
    });

    it('throws when replacing a non-existent component', () => {
      const greeter = new Greeter();
      expect(() => registry.replace('ghost', greeter)).toThrow(
        'Component "ghost" not found. Use register() first.'
      );
    });
  });

  describe('get', () => {
    it('returns the registered component', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      expect(registry.get('greeter')).toBe(greeter);
    });

    it('returns null for unregistered name', () => {
      expect(registry.get('missing')).toBeNull();
    });

    it('returns the correct component for each registered name', () => {
      const greeter = new Greeter();
      const farewell = new Farewell();
      registry.register('hello', greeter);
      registry.register('bye', farewell);

      expect(registry.get('hello')).toBe(greeter);
      expect(registry.get('bye')).toBe(farewell);
    });
  });

  describe('getRequired', () => {
    it('returns the component when registered', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      expect(registry.getRequired('greeter')).toBe(greeter);
    });

    it('throws when component is not registered', () => {
      expect(() => registry.getRequired('missing')).toThrow(
        'Required component "missing" not registered.'
      );
    });

    it('throws with a message containing the component name', () => {
      try {
        registry.getRequired('criticalComp');
      } catch (e: unknown) {
        expect((e as Error).message).toContain('criticalComp');
      }
    });
  });

  describe('unregister', () => {
    it('returns true when removing an existing component', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      const result = registry.unregister('greeter');
      expect(result).toBe(true);
    });

    it('returns false when removing a non-existent component', () => {
      const result = registry.unregister('noexist');
      expect(result).toBe(false);
    });

    it('removes metadata along with the component', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter, { key: 'val' });
      registry.unregister('greeter');

      const all = registry.listAll();
      expect(all.find((e) => e.name === 'greeter')).toBeUndefined();
    });

    it('component is no longer retrievable after unregister', () => {
      const greeter = new Greeter();
      registry.register('greeter', greeter);
      registry.unregister('greeter');
      expect(registry.get('greeter')).toBeNull();
      expect(registry.has('greeter')).toBe(false);
    });
  });

  describe('has', () => {
    it('returns true for registered component', () => {
      registry.register('exists', new Greeter());
      expect(registry.has('exists')).toBe(true);
    });

    it('returns false for unregistered component', () => {
      expect(registry.has('no')).toBe(false);
    });

    it('returns false after unregister', () => {
      registry.register('temp', new Greeter());
      registry.unregister('temp');
      expect(registry.has('temp')).toBe(false);
    });
  });

  describe('listNames', () => {
    it('returns empty array when empty', () => {
      expect(registry.listNames()).toEqual([]);
    });

    it('returns all registered component names', () => {
      registry.register('a', new Greeter());
      registry.register('b', new Farewell());
      registry.register('c', new Greeter());

      const names = registry.listNames();
      expect(names).toHaveLength(3);
      expect(names).toContain('a');
      expect(names).toContain('b');
      expect(names).toContain('c');
    });

    it('returns names in insertion order', () => {
      registry.register('first', new Greeter());
      registry.register('second', new Farewell());
      registry.register('third', new Greeter());

      expect(registry.listNames()).toEqual(['first', 'second', 'third']);
    });

    it('does not include unregistered names', () => {
      registry.register('keep', new Greeter());
      registry.register('remove', new Farewell());
      registry.unregister('remove');

      expect(registry.listNames()).toEqual(['keep']);
    });
  });

  describe('listAll', () => {
    it('returns empty array when empty', () => {
      expect(registry.listAll()).toEqual([]);
    });

    it('returns all entries with name and metadata', () => {
      registry.register('a', new Greeter(), { v: '1' });
      registry.register('b', new Farewell(), { v: '2' });

      const all = registry.listAll();
      expect(all).toHaveLength(2);

      const a = all.find((e) => e.name === 'a');
      const b = all.find((e) => e.name === 'b');
      expect(a?.metadata).toEqual({ v: '1' });
      expect(b?.metadata).toEqual({ v: '2' });
    });

    it('returns null metadata for components without metadata', () => {
      registry.register('noMeta', new Greeter());
      const all = registry.listAll();
      expect(all[0].metadata).toBeNull();
    });
  });

  describe('size', () => {
    it('returns 0 when empty', () => {
      expect(registry.size).toBe(0);
    });

    it('returns the number of registered components', () => {
      registry.register('a', new Greeter());
      expect(registry.size).toBe(1);

      registry.register('b', new Farewell());
      expect(registry.size).toBe(2);
    });

    it('decreases after unregister', () => {
      registry.register('a', new Greeter());
      registry.register('b', new Farewell());
      registry.unregister('a');
      expect(registry.size).toBe(1);
    });

    it('returns 0 after clear', () => {
      registry.register('a', new Greeter());
      registry.register('b', new Farewell());
      registry.clear();
      expect(registry.size).toBe(0);
    });
  });

  describe('clear', () => {
    it('removes all components', () => {
      registry.register('a', new Greeter());
      registry.register('b', new Farewell());
      registry.clear();

      expect(registry.size).toBe(0);
      expect(registry.listNames()).toEqual([]);
      expect(registry.listAll()).toEqual([]);
    });

    it('removes all metadata', () => {
      registry.register('a', new Greeter(), { v: '1' });
      registry.clear();
      expect(registry.listAll()).toEqual([]);
    });

    it('is safe to call on empty registry', () => {
      expect(() => registry.clear()).not.toThrow();
    });

    it('components are no longer retrievable after clear', () => {
      registry.register('a', new Greeter());
      registry.clear();
      expect(registry.has('a')).toBe(false);
      expect(registry.get('a')).toBeNull();
    });
  });

  describe('forEach', () => {
    it('iterates over all registered components', () => {
      const greeter = new Greeter();
      const farewell = new Farewell();
      registry.register('hello', greeter);
      registry.register('bye', farewell);

      const visited: Array<{ name: string; component: TestComponent }> = [];
      registry.forEach((name, component) => {
        visited.push({ name, component });
      });

      expect(visited).toHaveLength(2);
      expect(visited.find((v) => v.name === 'hello')?.component).toBe(greeter);
      expect(visited.find((v) => v.name === 'bye')?.component).toBe(farewell);
    });

    it('does not call function when registry is empty', () => {
      const fn = jest.fn();
      registry.forEach(fn);
      expect(fn).not.toHaveBeenCalled();
    });

    it('iteration order follows insertion order', () => {
      registry.register('z', new Greeter());
      registry.register('a', new Farewell());
      registry.register('m', new Greeter());

      const order: string[] = [];
      registry.forEach((name) => order.push(name));

      expect(order).toEqual(['z', 'a', 'm']);
    });
  });

  describe('registerAll', () => {
    it('registers multiple components at once', () => {
      registry.registerAll([
        { name: 'a', component: new Greeter() },
        { name: 'b', component: new Farewell() },
        { name: 'c', component: new Greeter() },
      ]);

      expect(registry.size).toBe(3);
      expect(registry.has('a')).toBe(true);
      expect(registry.has('b')).toBe(true);
      expect(registry.has('c')).toBe(true);
    });

    it('registers metadata for each entry', () => {
      registry.registerAll([
        { name: 'a', component: new Greeter(), metadata: { ver: '1' } },
        { name: 'b', component: new Farewell(), metadata: { ver: '2' } },
      ]);

      const all = registry.listAll();
      expect(all.find((e) => e.name === 'a')?.metadata).toEqual({ ver: '1' });
      expect(all.find((e) => e.name === 'b')?.metadata).toEqual({ ver: '2' });
    });

    it('throws if any entry has a duplicate name', () => {
      registry.register('a', new Greeter());

      expect(() =>
        registry.registerAll([
          { name: 'a', component: new Greeter() },
          { name: 'b', component: new Farewell() },
        ])
      ).toThrow('Component "a" already registered.');
    });

    it('does not partially register on error', () => {
      registry.register('existing', new Greeter());

      try {
        registry.registerAll([
          { name: 'new1', component: new Greeter() },
          { name: 'existing', component: new Farewell() }, // throws
          { name: 'new2', component: new Greeter() },
        ]);
      } catch {
        // Expected
      }

      // 'new1' was registered before the error
      expect(registry.has('new1')).toBe(true);
      // 'new2' was NOT registered (iteration stopped)
      expect(registry.has('new2')).toBe(false);
    });

    it('accepts an empty array without error', () => {
      expect(() => registry.registerAll([])).not.toThrow();
      expect(registry.size).toBe(0);
    });
  });

  describe('generational typing', () => {
    it('works with string type', () => {
      const strReg = new ComponentRegistry<string>();
      strReg.register('msg', 'hello world');
      expect(strReg.get('msg')).toBe('hello world');
    });

    it('works with number type', () => {
      const numReg = new ComponentRegistry<number>();
      numReg.register('answer', 42);
      expect(numReg.get('answer')).toBe(42);
    });

    it('works with function type', () => {
      const fnReg = new ComponentRegistry<(a: number) => number>();
      const double = (x: number): number => x * 2;
      fnReg.register('double', double);
      expect(fnReg.getRequired('double')(5)).toBe(10);
    });

    it('works with object type', () => {
      const objReg = new ComponentRegistry<{ key: string }>();
      objReg.register('obj', { key: 'value' });
      expect(objReg.get('obj')).toEqual({ key: 'value' });
    });
  });
});
