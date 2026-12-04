import type { CreateTodoRequest, Todo, UpdateTodoRequest } from '@/types/todo'

const BASE = '/api/todos'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message)
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

  if (!res.ok) {
    // Los errores de validación llegan como ProblemDetails (RFC 9457)
    const problem = await res.json().catch(() => null)
    throw new ApiError(
      res.status,
      problem?.title ?? res.statusText,
      problem?.errors,
    )
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

export const todosApi = {
  getAll: () => request<Todo[]>(BASE),
  create: (data: CreateTodoRequest) =>
    request<Todo>(BASE, { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: UpdateTodoRequest) =>
    request<Todo>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id: number) => request<void>(`${BASE}/${id}`, { method: 'DELETE' }),
}