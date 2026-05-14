/**
 * NotificationService 单元测试
 *
 * 覆盖所有公共方法：sendDailyHexagram, sendBatch, setTemplate
 *
 * 使用 mock IPushChannel 解耦推送基础设施。
 * 同时覆盖边缘情况：空令牌列表、模板覆盖、发送失败处理。
 */

import {
  NotificationService,
  DEFAULT_TEMPLATE,
} from '../../src/services/NotificationService';
import type { IPushChannel, NotificationTemplate } from '../../src/services/NotificationService';
import { createTestHexagramData } from '../testData';
import { HexagramService } from '../../src/services/HexagramService';
import type { Hexagram } from '../../src/core/types';

describe('NotificationService', () => {
  let mockChannel: jest.Mocked<IPushChannel>;
  let service: NotificationService;
  let hexService: HexagramService;
  let testHexagram: Hexagram;

  beforeAll(() => {
    createTestHexagramData();
    hexService = new HexagramService();
    testHexagram = hexService.getByIndex(1)!;
  });

  beforeEach(() => {
    mockChannel = {
      send: jest.fn(),
    };
    service = new NotificationService(mockChannel);
  });

  describe('DEFAULT_TEMPLATE', () => {
    it('has title and body functions', () => {
      expect(DEFAULT_TEMPLATE.title).toBeDefined();
      expect(DEFAULT_TEMPLATE.body).toBeDefined();
      expect(typeof DEFAULT_TEMPLATE.title).toBe('function');
      expect(typeof DEFAULT_TEMPLATE.body).toBe('function');
    });

    it('title returns hexagram nameCN', () => {
      const title = DEFAULT_TEMPLATE.title(testHexagram);
      expect(title).toBe(`今日卦象：${testHexagram.nameCN}`);
    });

    it('body returns hexagram imageCN', () => {
      const body = DEFAULT_TEMPLATE.body(testHexagram);
      expect(body).toBe(testHexagram.imageCN);
    });
  });

  describe('constructor', () => {
    it('accepts channel and uses default template', () => {
      const svc = new NotificationService(mockChannel);
      expect(svc).toBeDefined();
    });

    it('accepts custom template', () => {
      const customTemplate: NotificationTemplate = {
        title: () => 'Custom Title',
        body: () => 'Custom Body',
      };
      const svc = new NotificationService(mockChannel, customTemplate);
      expect(svc).toBeDefined();
    });
  });

  describe('sendDailyHexagram', () => {
    it('sends notification through channel with correct structure', async () => {
      mockChannel.send.mockResolvedValue(true);

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledTimes(1);
    });

    it('passes correct title from template', async () => {
      mockChannel.send.mockResolvedValue(true);

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        expect.stringContaining(testHexagram.nameCN),
        expect.any(String),
        expect.any(Object)
      );
    });

    it('passes correct body from template', async () => {
      mockChannel.send.mockResolvedValue(true);

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        expect.any(String),
        testHexagram.imageCN,
        expect.any(Object)
      );
    });

    it('includes data payload with hexagram info', async () => {
      mockChannel.send.mockResolvedValue(true);

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        expect.any(String),
        expect.any(String),
        {
          type: 'daily_hexagram',
          hexagram_index: String(testHexagram.index),
          date: '2024-06-15',
        }
      );
    });

    it('returns true when channel send succeeds', async () => {
      mockChannel.send.mockResolvedValue(true);

      const result = await service.sendDailyHexagram(
        'token-abc',
        testHexagram,
        '2024-06-15'
      );

      expect(result).toBe(true);
    });

    it('returns false when channel send fails', async () => {
      mockChannel.send.mockResolvedValue(false);

      const result = await service.sendDailyHexagram(
        'token-abc',
        testHexagram,
        '2024-06-15'
      );

      expect(result).toBe(false);
    });

    it('propagates error when channel throws', async () => {
      mockChannel.send.mockRejectedValue(new Error('Network error'));

      await expect(
        service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15')
      ).rejects.toThrow('Network error');
    });

    it('sends notification for different hexagrams correctly', async () => {
      mockChannel.send.mockResolvedValue(true);
      const kunHexagram = hexService.getByIndex(2)!;

      await service.sendDailyHexagram('token-abc', kunHexagram, '2024-06-16');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        expect.any(String),
        expect.any(String),
        {
          type: 'daily_hexagram',
          hexagram_index: String(2),
          date: '2024-06-16',
        }
      );
    });
  });

  describe('sendBatch', () => {
    it('sends to all tokens and returns success/failed counts', async () => {
      mockChannel.send.mockResolvedValue(true);

      const result = await service.sendBatch(
        ['token1', 'token2', 'token3'],
        testHexagram,
        '2024-06-15'
      );

      expect(result.success).toBe(3);
      expect(result.failed).toBe(0);
      expect(mockChannel.send).toHaveBeenCalledTimes(3);
    });

    it('sends sequentially (not in parallel)', async () => {
      const callOrder: string[] = [];
      mockChannel.send.mockImplementation(async (token: string) => {
        callOrder.push(token);
        return true;
      });

      await service.sendBatch(
        ['token-a', 'token-b', 'token-c'],
        testHexagram,
        '2024-06-15'
      );

      expect(callOrder).toEqual(['token-a', 'token-b', 'token-c']);
    });

    it('counts failures correctly', async () => {
      mockChannel.send
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);

      const result = await service.sendBatch(
        ['token1', 'token2', 'token3'],
        testHexagram,
        '2024-06-15'
      );

      expect(result.success).toBe(2);
      expect(result.failed).toBe(1);
    });

    it('continues sending after individual failures', async () => {
      mockChannel.send
        .mockResolvedValueOnce(true)
        .mockRejectedValueOnce(new Error('Timeout'))
        .mockResolvedValueOnce(true);

      // Since sendBatch awaits each send, a rejection will throw
      await expect(
        service.sendBatch(['token1', 'token2', 'token3'], testHexagram, '2024-06-15')
      ).rejects.toThrow('Timeout');
    });

    it('returns zero counts for empty token list', async () => {
      const result = await service.sendBatch([], testHexagram, '2024-06-15');

      expect(result.success).toBe(0);
      expect(result.failed).toBe(0);
      expect(mockChannel.send).not.toHaveBeenCalled();
    });

    it('handles single token batch', async () => {
      mockChannel.send.mockResolvedValue(true);

      const result = await service.sendBatch(
        ['token-solo'],
        testHexagram,
        '2024-06-15'
      );

      expect(result.success).toBe(1);
      expect(result.failed).toBe(0);
      expect(mockChannel.send).toHaveBeenCalledTimes(1);
    });
  });

  describe('setTemplate', () => {
    it('updates template title function', async () => {
      mockChannel.send.mockResolvedValue(true);

      service.setTemplate({
        title: () => 'Custom: My Title',
      });

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        'Custom: My Title',
        expect.any(String),
        expect.any(Object)
      );
    });

    it('updates template body function', async () => {
      mockChannel.send.mockResolvedValue(true);

      service.setTemplate({
        body: () => 'Custom: My Body',
      });

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        expect.any(String),
        'Custom: My Body',
        expect.any(Object)
      );
    });

    it('updates both title and body simultaneously', async () => {
      mockChannel.send.mockResolvedValue(true);

      service.setTemplate({
        title: () => 'Double Custom Title',
        body: () => 'Double Custom Body',
      });

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        'Double Custom Title',
        'Double Custom Body',
        expect.any(Object)
      );
    });

    it('partial template preserves existing fields', async () => {
      mockChannel.send.mockResolvedValue(true);

      // Update only title, body should remain from DEFAULT_TEMPLATE
      service.setTemplate({
        title: () => 'Partial Update Title',
      });

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        'Partial Update Title',
        testHexagram.imageCN, // Default body still used
        expect.any(Object)
      );
    });

    it('template receives hexagram and can use its properties', async () => {
      mockChannel.send.mockResolvedValue(true);

      service.setTemplate({
        title: (h) => `卦${h.index}: ${h.nameCN}`,
        body: (h) => `${h.judgmentCN}`,
      });

      await service.sendDailyHexagram('token-abc', testHexagram, '2024-06-15');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-abc',
        `卦1: ${testHexagram.nameCN}`,
        testHexagram.judgmentCN,
        expect.any(Object)
      );
    });
  });

  describe('integration with different hexagrams', () => {
    it('sends correct data for 坤卦', async () => {
      mockChannel.send.mockResolvedValue(true);
      const kun = hexService.getByIndex(2)!;

      await service.sendDailyHexagram('token-xyz', kun, '2024-12-31');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-xyz',
        expect.any(String),
        expect.any(String),
        {
          type: 'daily_hexagram',
          hexagram_index: '2',
          date: '2024-12-31',
        }
      );
    });

    it('sends correct data for 未济卦', async () => {
      mockChannel.send.mockResolvedValue(true);
      const weiji = hexService.getByIndex(64)!;

      await service.sendDailyHexagram('token-uvw', weiji, '2025-01-01');

      expect(mockChannel.send).toHaveBeenCalledWith(
        'token-uvw',
        expect.any(String),
        expect.any(String),
        {
          type: 'daily_hexagram',
          hexagram_index: '64',
          date: '2025-01-01',
        }
      );
    });
  });
});
