import type { IStorageBackend } from '@yilan/iching'

export class LocalStorageBackend implements IStorageBackend {
  constructor(private readonly prefix = 'yilan:') {}

  async save(key: string, data: Record<string, unknown>): Promise<void> {
    localStorage.setItem(this.resolveKey(key), JSON.stringify(data))
  }

  async load(key: string): Promise<Record<string, unknown> | null> {
    const raw = localStorage.getItem(this.resolveKey(key))
    if (!raw) {return null}

    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null
    }

    return parsed as Record<string, unknown>
  }

  async delete(key: string): Promise<void> {
    localStorage.removeItem(this.resolveKey(key))
  }

  async listKeys(prefix?: string): Promise<string[]> {
    const resolvedPrefix = this.resolveKey(prefix ?? '')
    const keys: string[] = []

    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index)
      if (key && key.startsWith(resolvedPrefix)) {
        keys.push(key.slice(this.prefix.length))
      }
    }

    return keys
  }

  async exists(key: string): Promise<boolean> {
    return localStorage.getItem(this.resolveKey(key)) !== null
  }

  private resolveKey(key: string): string {
    return `${this.prefix}${key}`
  }
}
