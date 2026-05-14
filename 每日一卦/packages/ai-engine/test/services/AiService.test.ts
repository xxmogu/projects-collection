/**
 * AiService 单元测试
 */

import { createTestAiService, makeProviderResponse, makeTestRequest } from '../helpers';
import { TEST_ICHING_CONTEXT, SAMPLE_AI_RESPONSE_JSON } from '../testData';
import type { AiProviderResponse } from '../../src/plugins/IAiProvider';

describe('AiService', () => {
  it('analyzes iching request and returns structured response', async () => {
    const service = createTestAiService();
    const request = makeTestRequest('iching', TEST_ICHING_CONTEXT);

    const result = await service.analyze(request);

    expect(result.id).toBe('test-response-id');
    expect(result.model).toBe('deepseek-chat');
    expect(result.cached).toBe(false);
    expect(result.tokensUsed).toBe(500);
    expect(result.reading.summary).toContain('积蓄力量');
    expect(result.reading.situation).toContain('转折期');
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.reading)).toBe(true);
  });

  it('returns different reading for different types', async () => {
    const tarotResponse: AiProviderResponse = {
      id: 'tarot-resp',
      model: 'deepseek-chat',
      content: JSON.stringify({
        summary: '牌阵显示新机遇即将到来',
        situation: '你正站在选择的十字路口',
        additional: '过去-愚者代表冒险开始',
        advice: '1. 相信直觉\n2. 把握机会\n3. 保持耐心',
        cautions: '不要被表面现象迷惑',
        followUpQuestion: '你真正想要的是什么？',
      }),
      tokensUsed: 400,
    };

    const service = createTestAiService([tarotResponse]);
    const request = makeTestRequest('tarot', TEST_ICHING_CONTEXT as never);

    const result = await service.analyze(request);
    expect(result.reading.summary).toContain('新机遇');
    expect(result.reading.additional).toContain('愚者');
  });

  it('passes correct messages to provider', async () => {
    let capturedMessages: unknown = null;
    const provider = {
      sendMessage: async (messages: unknown) => {
        capturedMessages = messages;
        return makeProviderResponse();
      },
    };

    const { AiService } = require('../../src/services/AiService');
    const service = new AiService({ provider });
    const request = makeTestRequest('iching', TEST_ICHING_CONTEXT);

    await service.analyze(request);

    const msgs = capturedMessages as Array<{ role: string; content: string }>;
    expect(msgs).toHaveLength(2);
    expect(msgs[0].role).toBe('system');
    expect(msgs[0].content).toContain('易览先生');
    expect(msgs[1].role).toBe('user');
    expect(msgs[1].content).toContain('乾');
  });
});
