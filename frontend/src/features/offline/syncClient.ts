import { apiFetch } from '../../services/api'
import { getClientId, listQueue, removeMany } from './offlineDb'

export async function syncOfflineQueue(token: string | null) {
  if (!token) return { ok: false, reason: 'no-token' as const }
  if (!navigator.onLine) return { ok: false, reason: 'offline' as const }

  const clientId = await getClientId()
  const items = await listQueue(50)
  if (items.length === 0) return { ok: true, applied: 0 }

  // 1) Send queue items (idempotent on backend)
  await apiFetch<{ ok: true }>(
    '/sync/queue',
    {
      method: 'POST',
      token,
      body: JSON.stringify({
        clientId,
        items: items.map((i) => ({ itemId: i.itemId, type: i.type, payload: i.payload })),
      }),
    },
  )

  // 2) Ask backend to apply pending items
  const appliedRes = await apiFetch<{ ok: true; applied: string[]; failed: { itemId: string }[] }>(
    '/sync/apply',
    {
      method: 'POST',
      token,
      body: JSON.stringify({ clientId, limit: 50 }),
    },
  )

  if (appliedRes.applied?.length) await removeMany(appliedRes.applied)
  return { ok: true, applied: appliedRes.applied?.length ?? 0, failed: appliedRes.failed ?? [] }
}

