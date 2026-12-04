export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!res.ok) {
    // Los errores llegan como ProblemDetails (RFC 9457)
    const problem = await res.json().catch(() => null)
    throw new ApiError(res.status, problem?.title ?? res.statusText, problem?.errors)
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const http = {
  get: <T>(url: string) => request<T>(url),
  post: <T>(url: string, body: unknown) =>
    request<T>(url, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown) =>
    request<T>(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T = void>(url: string) => request<T>(url, { method: 'DELETE' }),
}
