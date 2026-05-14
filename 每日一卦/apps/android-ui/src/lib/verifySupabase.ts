/**
 * Supabase app_storage 连接验证。
 *
 * 运行前：
 * 1. 在 Supabase SQL editor 执行 apps/android-ui/supabase/schema.sql
 * 2. 在仓库根目录 .env 配置 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
 */

import { ensureSupabaseSession, getSupabase, releaseSupabase } from './supabase'
import { SupabaseStorageBackend } from './SupabaseStorageBackend'

const STORAGE_BACKEND = new SupabaseStorageBackend()

async function testConnection(): Promise<boolean> {
  console.log('[Test 1] app_storage 查询连接...')
  try {
    const supabase = getSupabase()
    const userId = await ensureSupabaseSession()
    const { error } = await supabase.from('app_storage').select('key').eq('user_id', userId).limit(1)
    if (error) {throw error}
    console.log('  OK: Supabase app_storage 可查询')
    return true
  } catch (err) {
    console.error('  FAIL: Supabase 连接失败', err)
    return false
  }
}

async function testStorageBackendCRUD(): Promise<boolean> {
  console.log('[Test 2] IStorageBackend CRUD...')
  const testKey = `__phase2_verify_${Date.now()}`
  const initial = { message: 'phase2', timestamp: Date.now() }

  try {
    await STORAGE_BACKEND.save(testKey, initial)

    const loaded = await STORAGE_BACKEND.load(testKey)
    if (!loaded || loaded.message !== initial.message) {
      throw new Error('load 返回数据与 save 不一致')
    }

    const exists = await STORAGE_BACKEND.exists(testKey)
    if (!exists) {throw new Error('exists 未找到已写入 key')}

    const keys = await STORAGE_BACKEND.listKeys('__phase2_verify_')
    if (!keys.includes(testKey)) {throw new Error('listKeys 未包含测试 key')}

    await STORAGE_BACKEND.save(testKey, { ...initial, message: 'updated' })
    const updated = await STORAGE_BACKEND.load(testKey)
    if (updated?.message !== 'updated') {throw new Error('upsert 更新失败')}

    await STORAGE_BACKEND.delete(testKey)
    const deleted = await STORAGE_BACKEND.load(testKey)
    if (deleted !== null) {throw new Error('delete 后仍能读到数据')}

    console.log('  OK: CRUD 验证通过')
    return true
  } catch (err) {
    console.error('  FAIL: CRUD 验证失败', err)
    try { await STORAGE_BACKEND.delete(testKey) } catch { /* best effort cleanup */ }
    return false
  }
}

async function testConcurrentAccess(): Promise<boolean> {
  console.log('[Test 3] 并发读写...')
  const prefix = `__phase2_concurrent_${Date.now()}_`
  try {
    await Promise.all(
      Array.from({ length: 5 }, (_, index) =>
        STORAGE_BACKEND.save(`${prefix}${index}`, { index }),
      ),
    )

    const reads = await Promise.all(
      Array.from({ length: 5 }, (_, index) =>
        STORAGE_BACKEND.load(`${prefix}${index}`),
      ),
    )

    const valid = reads.every((row, index) => row?.index === index)
    if (!valid) {throw new Error('并发读取数据不一致')}

    await Promise.all(
      Array.from({ length: 5 }, (_, index) =>
        STORAGE_BACKEND.delete(`${prefix}${index}`),
      ),
    )

    console.log('  OK: 并发验证通过')
    return true
  } catch (err) {
    console.error('  FAIL: 并发验证失败', err)
    return false
  }
}

export async function runAllVerifications(): Promise<{
  passed: number
  failed: number
  total: number
  details: Array<{ name: string; passed: boolean }>
}> {
  const tests = [
    { name: '连接可用性', fn: testConnection },
    { name: 'IStorageBackend CRUD', fn: testStorageBackendCRUD },
    { name: '并发稳定性', fn: testConcurrentAccess },
  ]

  const details: Array<{ name: string; passed: boolean }> = []
  for (const test of tests) {
    details.push({ name: test.name, passed: await test.fn() })
  }

  releaseSupabase()

  const passed = details.filter((result) => result.passed).length
  const failed = details.length - passed
  console.log(`Supabase 验证结果: ${passed}/${details.length} 通过`)

  return { passed, failed, total: details.length, details }
}

type VerificationWindow = Window & {
  __RUN_SUPABASE_VERIFICATION__?: boolean
  __SUPABASE_VERIFICATION_RESULT__?: Awaited<ReturnType<typeof runAllVerifications>>
}

if (typeof window !== 'undefined' && (window as VerificationWindow).__RUN_SUPABASE_VERIFICATION__) {
  runAllVerifications().then((result) => {
    const targetWindow = window as VerificationWindow
    targetWindow.__SUPABASE_VERIFICATION_RESULT__ = result
  })
}
