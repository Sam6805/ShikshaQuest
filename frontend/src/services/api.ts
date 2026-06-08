export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'

export type ApiErrorShape = {
  message: string
  details?: unknown
}

export class ApiError extends Error {
  status: number
  payload?: ApiErrorShape
  constructor(status: number, message: string, payload?: ApiErrorShape) {
    super(message)
    this.status = status
    this.payload = payload
  }
}

function getStoredToken(): string | null {
  try {
    const raw = localStorage.getItem('stemquest.auth')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.token ?? null
  } catch {
    return null
  }
}

export async function apiFetch<T>(
  path: string,
  opts: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`
  const token = opts.token ?? getStoredToken()
  
  const res = await fetch(url, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers ?? {}),
    },
  })

  const text = await res.text()
  const body = text ? (JSON.parse(text) as unknown) : undefined

  if (!res.ok) {
    const msg =
      (body as any)?.message ??
      `Request failed (${res.status})`
    throw new ApiError(res.status, msg, body as ApiErrorShape)
  }

  return body as T
}

// API client for gamification services
const apiClient = {
  get: <T,>(path: string) => apiFetch<T>(path, { method: 'GET' }),
  post: <T,>(path: string, data?: unknown) =>
    apiFetch<T>(path, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),
  put: <T,>(path: string, data?: unknown) =>
    apiFetch<T>(path, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),
  delete: <T,>(path: string) => apiFetch<T>(path, { method: 'DELETE' }),
}

export default apiClient

