/**
 * SupabaseAiProvider — 实现 @yilan/ai 的 IAiProvider 契约
 *
 * 通过 Supabase Edge Function 安全代理调用 DeepSeek，
 * API Key 仅存在于服务端，不暴露给前端。
 */
import { getSupabase, isSupabaseConfigured } from '../../lib/index';

const FUNCTION_NAME = 'ai-iching-reading';

export class SupabaseAiProvider {
  /**
   * 发送消息并获取 AI 响应（IAiProvider.sendMessage 契约）
   * @param {readonly Array<{role: 'system'|'user', content: string}>} messages
   * @returns {Promise<{id: string, model: string, content: string, tokensUsed?: number}>}
   */
  async sendMessage(messages) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase not configured');
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.functions.invoke(FUNCTION_NAME, {
      body: {
        mode: 'raw',
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
      },
    });

    if (error) {
      throw new Error(error.message || 'Edge Function error');
    }
    if (data?.error) {
      throw new Error(data.error.message || data.error.code || 'Edge Function returned error');
    }

    return {
      id: data?.id ?? '',
      model: data?.model ?? 'deepseek-chat',
      content: data?.content ?? '',
      tokensUsed: data?.tokensUsed,
    };
  }
}
