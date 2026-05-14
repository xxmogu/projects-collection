/**
 * BaziInterpreter 单元测试
 */
import { BaziInterpreter } from '../../src/services/BaziInterpreter';
import { BasicInterpreter } from '../../src/services/BasicInterpreter';
import { ProfessionalInterpreter } from '../../src/services/ProfessionalInterpreter';
import { TEST_INPUT } from '../testData';
import { assertValidBaziResult } from '../helpers';

describe('BaziInterpreter', () => {
  describe('interpret', () => {
    it('should produce valid BaziResult from input', () => {
      const interpreter = new BaziInterpreter();
      const result = interpreter.interpret(TEST_INPUT);
      assertValidBaziResult(result);
    });

    it('should reject invalid year', () => {
      const interpreter = new BaziInterpreter();
      expect(() => interpreter.interpret({ ...TEST_INPUT, year: 1800 })).toThrow('年份');
    });

    it('should reject invalid month', () => {
      const interpreter = new BaziInterpreter();
      expect(() => interpreter.interpret({ ...TEST_INPUT, month: 13 })).toThrow('月份');
    });

    it('should reject invalid day', () => {
      const interpreter = new BaziInterpreter();
      expect(() => interpreter.interpret({ ...TEST_INPUT, day: 32 })).toThrow('日期');
    });

    it('should reject invalid hour', () => {
      const interpreter = new BaziInterpreter();
      expect(() => interpreter.interpret({ ...TEST_INPUT, hour: 24 })).toThrow('小时');
    });

    it('should use BasicInterpreter style when set', () => {
      const basic = new BasicInterpreter();
      const interpreter = new BaziInterpreter(basic);
      const result = interpreter.interpret(TEST_INPUT);
      expect(result.comprehensive).toContain('您好');
    });

    it('should use ProfessionalInterpreter style when set', () => {
      const pro = new ProfessionalInterpreter();
      const interpreter = new BaziInterpreter(pro);
      const result = interpreter.interpret(TEST_INPUT);
      expect(result.comprehensive).toContain('四柱');
    });

    it('should allow changing style', () => {
      const interpreter = new BaziInterpreter();
      const result1 = interpreter.interpret(TEST_INPUT);

      interpreter.setStyle(new BasicInterpreter());
      const result2 = interpreter.interpret(TEST_INPUT);

      expect(result1.comprehensive).not.toBe(result2.comprehensive);
    });
  });
});

describe('BasicInterpreter', () => {
  it('should produce plain language interpretation', () => {
    const interpreter = new BaziInterpreter(new BasicInterpreter());
    const result = interpreter.interpret(TEST_INPUT);
    expect(result.comprehensive).toContain('日主');
    expect(result.comprehensive.length).toBeGreaterThan(0);
  });
});

describe('ProfessionalInterpreter', () => {
  it('should produce technical interpretation', () => {
    const interpreter = new BaziInterpreter(new ProfessionalInterpreter());
    const result = interpreter.interpret(TEST_INPUT);
    expect(result.comprehensive).toContain('乾造');
    expect(result.comprehensive).toContain('纳音');
    expect(result.comprehensive).toContain('十神');
  });
});
