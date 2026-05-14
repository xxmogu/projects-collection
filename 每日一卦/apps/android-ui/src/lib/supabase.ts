/**
 * Supabase 客户端单例
 *
 * 安全最佳实践：
 * - 使用 Anon Key（公开密钥），绝不暴露 Service Role Key 给客户端
 * - 环境变量通过 Vite 的 import.meta.env 注入，构建时静态替换
 * - 启用 Row Level Security (RLS) 保护数据访问
 * - 客户端不执行任何 DDL 操作
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

let _client: SupabaseClient | null = null
let _sessionPromise: Promise<string> | null = null

export function isSupabaseConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)
}

/**
 * 获取 Supabase 客户端单例
 *
 * 延迟初始化，首次调用时创建客户端实例。
 * VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY 通过 Vite 的环境变量系统注入。
 */
export function getSupabase(): SupabaseClient {
  if (_client) {return _client}

  const url = import.meta.env.VITE_SUPABASE_URL
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'Supabase 环境变量未配置。请确保 .env 文件中设置了 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY。'
    )
  }

  _client = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
    db: {
      schema: 'public',
    },
    global: {
      headers: {
        'x-app-name': 'yilan-iching',
      },
    },
  })

  return _client
}

async function getOrCreateSupabaseUserId(): Promise<string> {
  const supabase = getSupabase()
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

  if (sessionError) {
    throw new Error(`Supabase session check failed: ${sessionError.message}`)
  }

  const existingUserId = sessionData.session?.user?.id
  if (existingUserId) {
    return existingUserId
  }

  const { data, error } = await supabase.auth.signInAnonymously()
  if (error) {
    throw new Error(`Supabase anonymous sign-in failed: ${error.message}`)
  }

  const userId = data.user?.id ?? data.session?.user?.id
  if (!userId) {
    throw new Error('Supabase anonymous sign-in did not return a user id')
  }

  return userId
}

export async function ensureSupabaseSession(): Promise<string> {
  if (!_sessionPromise) {
    _sessionPromise = getOrCreateSupabaseUserId().catch((error: unknown) => {
      _sessionPromise = null
      throw error
    })
  }

  return _sessionPromise
}

export function clearSupabaseSessionCache(): void {
  _sessionPromise = null
}

/**
 * 释放 Supabase 客户端连接（主要用于测试清理）
 */
export function releaseSupabase(): void {
  _client = null
  clearSupabaseSessionCache()
}
