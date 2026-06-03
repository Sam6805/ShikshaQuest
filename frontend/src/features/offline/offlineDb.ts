import { openDB, type DBSchema } from 'idb'

type QueueItemType = 'quiz_result' | 'progress_update'

export type OfflineQueueItem = {
  itemId: string
  type: QueueItemType
  payload: Record<string, any>
  createdAt: number
}

interface StemQuestDB extends DBSchema {
  queue: {
    key: string
    value: OfflineQueueItem
    indexes: { 'by-createdAt': number }
  }
  meta: {
    key: string
    value: { key: string; value: string }
  }
}

const DB_NAME = 'stemquest'
const DB_VERSION = 1

async function db() {
  return openDB<StemQuestDB>(DB_NAME, DB_VERSION, {
    upgrade(upgradeDb) {
      const queue = upgradeDb.createObjectStore('queue', { keyPath: 'itemId' })
      queue.createIndex('by-createdAt', 'createdAt')
      upgradeDb.createObjectStore('meta', { keyPath: 'key' })
    },
  })
}

export async function getClientId(): Promise<string> {
  const d = await db()
  const existing = await d.get('meta', 'clientId')
  if (existing?.value) return existing.value
  const id = `c_${crypto.randomUUID()}`
  await d.put('meta', { key: 'clientId', value: id })
  return id
}

export async function enqueue(item: Omit<OfflineQueueItem, 'createdAt'>) {
  const d = await db()
  await d.put('queue', { ...item, createdAt: Date.now() })
}

export async function listQueue(limit = 50): Promise<OfflineQueueItem[]> {
  const d = await db()
  const idx = d.transaction('queue').store.index('by-createdAt')
  const items: OfflineQueueItem[] = []
  let cursor = await idx.openCursor()
  while (cursor && items.length < limit) {
    items.push(cursor.value)
    cursor = await cursor.continue()
  }
  return items
}

export async function removeMany(itemIds: string[]) {
  const d = await db()
  const tx = d.transaction('queue', 'readwrite')
  for (const id of itemIds) await tx.store.delete(id)
  await tx.done
}

