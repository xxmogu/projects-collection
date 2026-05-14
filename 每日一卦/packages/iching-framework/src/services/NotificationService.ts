/**
 * 推送通知服务原子
 *
 * 管理每日卦象推送逻辑。
 * 与推送基础设施（FCM/个推/极光）解耦，
 * 通过依赖注入接入具体的推送通道。
 *
 * 单一职责：推送消息的构建和发送调度。
 */

import type { Hexagram } from '../core/types';

/**
 * 推送通道接口 — 由具体平台实现注入
 */
export interface IPushChannel {
  /** 发送推送通知 */
  send(userToken: string, title: string, body: string, data?: Record<string, string>): Promise<boolean>;
}

/**
 * 通知模板 — 可自定义的消息格式
 */
export interface NotificationTemplate {
  title: (hexagram: Hexagram) => string;
  body: (hexagram: Hexagram) => string;
}

/**
 * 默认通知模板
 */
export const DEFAULT_TEMPLATE: NotificationTemplate = {
  title: (h) => `今日卦象：${h.nameCN}`,
  body: (h) => h.imageCN || h.image,
};

/**
 * 推送通知服务
 */
export class NotificationService {
  private _channel: IPushChannel;
  private _template: NotificationTemplate;

  constructor(channel: IPushChannel, template?: NotificationTemplate) {
    this._channel = channel;
    this._template = template ?? DEFAULT_TEMPLATE;
  }

  /**
   * 给指定用户发送今日卦象推送
   */
  async sendDailyHexagram(
    userToken: string,
    hexagram: Hexagram,
    date: string
  ): Promise<boolean> {
    const title = this._template.title(hexagram);
    const body = this._template.body(hexagram);

    return this._channel.send(userToken, title, body, {
      type: 'daily_hexagram',
      hexagram_index: String(hexagram.index),
      date,
    });
  }

  /**
   * 批量发送推送（逐个发送，不并行以避免推送服务限流）
   */
  async sendBatch(
    tokens: string[],
    hexagram: Hexagram,
    date: string
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const token of tokens) {
      const ok = await this.sendDailyHexagram(token, hexagram, date);
      if (ok) {success++;}
      else {failed++;}
    }

    return { success, failed };
  }

  /**
   * 自定义通知模板
   */
  setTemplate(template: Partial<NotificationTemplate>): void {
    this._template = { ...this._template, ...template };
  }
}
