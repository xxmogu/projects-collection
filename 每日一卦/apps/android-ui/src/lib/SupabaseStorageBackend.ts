/**
 * Supabase 存储后端
 *
 * 实现 iching-framework 的 IStorageBackend 接口，
 * 将持久化操作委托给 Supabase (PostgreSQL)。
 *
 * 安全最佳实践：
 * - 所有查询使用参数化语句（Supabase SDK 自动处理）
 * - 表级别启用 RLS（Row Level Security）
 * - 不直接拼接 SQL
 */

import type { IStorageBackend } from '@yilan/iching'
import { ensureSupabaseSession, getSupabase } from './supabase'

const STORAGE_TABLE = 'app_storage'

export class SupabaseStorageBackend implements IStorageBackend {
  private async getScopedClient(): Promise<{
    supabase: ReturnType<typeof getSupabase>
    userId: string
  }> {
    const userId = await ensureSupabaseSession()
    return { supabase: getSupabase(), userId }
  }

  async save(key: string, data: Record<string, unknown>): Promise<void> {
    const { supabase, userId } = await this.getScopedClient()
    const { error } = await supabase.from(STORAGE_TABLE).upsert(
      {
        user_id: userId,
        key,
        data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,key' }
    )

    if (error) {
      throw new Error(`SupabaseStorageBackend.save 失败: ${error.message}`)
    }
  }

  async load(key: string): Promise<Record<string, unknown> | null> {
    const { supabase, userId } = await this.getScopedClient()
    const { data, error } = await supabase
      .from(STORAGE_TABLE)
      .select('data')
      .eq('user_id', userId)
      .eq('key', key)
      .maybeSingle()

    if (error) {
      throw new Error(`SupabaseStorageBackend.load 失败: ${error.message}`)
    }

    return (data?.data as Record<string, unknown>) ?? null
  }

  async delete(key: string): Promise<void> {
    const { supabase, userId } = await this.getScopedClient()
    const { error } = await supabase
      .from(STORAGE_TABLE)
      .delete()
      .eq('user_id', userId)
      .eq('key', key)

    if (error) {
      throw new Error(`SupabaseStorageBackend.delete 失败: ${error.message}`)
    }
  }

  async listKeys(prefix?: string): Promise<string[]> {
    const { supabase, userId } = await this.getScopedClient()

    let query = supabase.from(STORAGE_TABLE).select('key').eq('user_id', userId)

    if (prefix) {
      query = query.ilike('key', `${prefix}%`)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`SupabaseStorageBackend.listKeys 失败: ${error.message}`)
    }

    return (data ?? []).map((row: { key: string }) => row.key)
  }

  async exists(key: string): Promise<boolean> {
    const { supabase, userId } = await this.getScopedClient()
    const { count, error } = await supabase
      .from(STORAGE_TABLE)
      .select('key', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('key', key)

    if (error) {
      throw new Error(`SupabaseStorageBackend.exists 失败: ${error.message}`)
    }

    return (count ?? 0) > 0
  }
}
