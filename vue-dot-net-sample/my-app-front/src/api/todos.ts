import { http } from '@/api/http'
import type { CreateTodoRequest, Todo, UpdateTodoRequest } from '@/types/todo'

const BASE = '/api/todos'

export const todosApi = {
  getAll: () => http.get<Todo[]>(BASE),
  create: (data: CreateTodoRequest) => http.post<Todo>(BASE, data),
  update: (id: number, data: UpdateTodoRequest) => http.put<Todo>(`${BASE}/${id}`, data),
  remove: (id: number) => http.delete(`${BASE}/${id}`),
}
