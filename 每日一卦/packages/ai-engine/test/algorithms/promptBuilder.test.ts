/**
 * promptBuilder 单元测试
 */

import { buildSystemPrompt, buildUserPrompt } from '../../src/algorithms/promptBuilder';
import {
  TEST_ICHING_CONTEXT,
  TEST_TAROT_CONTEXT,
  TEST_BAZI_CONTEXT,
  TEST_ZIWEI_CONTEXT,
  TEST_ASTROLOGY_CONTEXT,
  TEST_MEIHUA_CONTEXT,
  TEST_QUESTION,
} from '../testData';

describe('buildSystemPrompt', () => {
  it('returns iching system prompt', () => {
    const prompt = buildSystemPrompt('iching');
    expect(prompt).toContain('易览先生');
    expect(prompt).toContain('64 卦');
  });

  it('returns tarot system prompt', () => {
    const prompt = buildSystemPrompt('tarot');
    expect(prompt).toContain('易览塔罗师');
    expect(prompt).toContain('78 张');
  });

  it('returns bazi system prompt', () => {
    const prompt = buildSystemPrompt('bazi');
    expect(prompt).toContain('易览命理师');
    expect(prompt).toContain('四柱八字');
  });

  it('returns ziwei system prompt', () => {
    const prompt = buildSystemPrompt('ziwei');
    expect(prompt).toContain('易览紫微师');
    expect(prompt).toContain('十二宫');
  });

  it('returns astrology system prompt', () => {
    const prompt = buildSystemPrompt('astrology');
    expect(prompt).toContain('易览占星师');
    expect(prompt).toContain('十二星座');
  });

  it('returns meihua system prompt', () => {
    const prompt = buildSystemPrompt('meihua');
    expect(prompt).toContain('易览梅易师');
    expect(prompt).toContain('体用生克');
  });
});

describe('buildUserPrompt', () => {
  it('builds iching user prompt with question and moving line', () => {
    const prompt = buildUserPrompt('iching', TEST_ICHING_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('乾（qián）');
    expect(prompt).toContain('第 1 卦');
    expect(prompt).toContain('元亨利贞');
    expect(prompt).toContain('初九');
    expect(prompt).toContain(TEST_QUESTION);
    expect(prompt).toContain('每日卦象');
  });

  it('builds tarot user prompt with cards', () => {
    const prompt = buildUserPrompt('tarot', TEST_TAROT_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('三牌阵');
    expect(prompt).toContain('愚者');
    expect(prompt).toContain('魔术师');
    expect(prompt).toContain('世界');
    expect(prompt).toContain('正位');
    expect(prompt).toContain('逆位');
    expect(prompt).toContain(TEST_QUESTION);
  });

  it('builds bazi user prompt with pillars', () => {
    const prompt = buildUserPrompt('bazi', TEST_BAZI_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('戊土');
    expect(prompt).toContain('甲子');
    expect(prompt).toContain('丙寅');
    expect(prompt).toContain('戊午');
    expect(prompt).toContain('庚申');
    expect(prompt).toContain(TEST_QUESTION);
  });

  it('builds ziwei user prompt', () => {
    const prompt = buildUserPrompt('ziwei', TEST_ZIWEI_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('紫微');
    expect(prompt).toContain('天相');
    expect(prompt).toContain('命宫');
    expect(prompt).toContain('寅');
    expect(prompt).toContain(TEST_QUESTION);
  });

  it('builds astrology user prompt', () => {
    const prompt = buildUserPrompt('astrology', TEST_ASTROLOGY_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('金牛座');
    expect(prompt).toContain('双鱼座');
    expect(prompt).toContain('狮子座');
    expect(prompt).toContain('日金合相');
    expect(prompt).toContain(TEST_QUESTION);
  });

  it('builds meihua user prompt', () => {
    const prompt = buildUserPrompt('meihua', TEST_MEIHUA_CONTEXT, TEST_QUESTION);
    expect(prompt).toContain('乾');
    expect(prompt).toContain('震');
    expect(prompt).toContain('天雷无妄');
    expect(prompt).toContain('风山渐');
    expect(prompt).toContain('天火同人');
    expect(prompt).toContain(TEST_QUESTION);
  });

  it('throws on unsupported divination type', () => {
    expect(() => buildUserPrompt('invalid' as never, {}, 'test')).toThrow('Unsupported divination type');
  });
});
