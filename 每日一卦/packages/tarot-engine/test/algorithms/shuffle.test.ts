/**
 * shuffle 算法单元测试
 */
import { createSeededRng, fisherYatesShuffle } from '../../src/algorithms/shuffle';

describe('shuffle', () => {
  describe('createSeededRng', () => {
    it('should produce deterministic sequence', () => {
      const rng1 = createSeededRng(42);
      const rng2 = createSeededRng(42);
      expect(rng1()).toBe(rng2());
      expect(rng1()).toBe(rng2());
    });

    it('should produce different sequences for different seeds', () => {
      const rng1 = createSeededRng(42);
      const rng2 = createSeededRng(99);
      expect(rng1()).not.toBe(rng2());
    });

    it('should produce values in [0, 1)', () => {
      const rng = createSeededRng(123);
      for (let i = 0; i < 100; i++) {
        const v = rng();
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThan(1);
      }
    });
  });

  describe('fisherYatesShuffle', () => {
    it('should return same length as input', () => {
      const arr = [1, 2, 3, 4, 5];
      const rng = () => Math.random();
      const result = fisherYatesShuffle(arr, rng);
      expect(result).toHaveLength(arr.length);
    });

    it('should not mutate original array', () => {
      const arr = [1, 2, 3, 4, 5];
      const original = [...arr];
      const rng = () => Math.random();
      fisherYatesShuffle(arr, rng);
      expect(arr).toEqual(original);
    });

    it('should contain all original elements', () => {
      const arr = [1, 2, 3, 4, 5];
      const rng = () => Math.random();
      const result = fisherYatesShuffle(arr, rng);
      expect(result.sort()).toEqual(arr.sort());
    });

    it('should produce deterministic result with seeded rng', () => {
      const arr = [1, 2, 3, 4, 5];
      const rng1 = createSeededRng(42);
      const rng2 = createSeededRng(42);
      const r1 = fisherYatesShuffle(arr, rng1);
      const r2 = fisherYatesShuffle(arr, rng2);
      expect(r1).toEqual(r2);
    });

    it('should handle empty array', () => {
      const rng = () => Math.random();
      const result = fisherYatesShuffle([], rng);
      expect(result).toEqual([]);
    });

    it('should handle single-element array', () => {
      const rng = () => Math.random();
      const result = fisherYatesShuffle([1], rng);
      expect(result).toEqual([1]);
    });
  });
});
