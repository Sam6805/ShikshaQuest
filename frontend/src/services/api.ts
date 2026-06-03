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

export async function apiFetch<T>(
  path: string,
  opts: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`
  const res = await fetch(url, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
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

