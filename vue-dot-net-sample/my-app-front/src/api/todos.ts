import { http } from '@/api/http'
import { toQueryString } from '@/api/query'
import type {
  CreateTodoRequest,
  Todo,
  TodoListParams,
  TodoPage,
  TodoStats,
  UpdateTodoRequest,
} from '@/types/todo'

const BASE = '/api/todos'

export const todosApi = {
  getPage: (params: TodoListParams = {}) =>
    http.get<TodoPage>(`${BASE}${toQueryString({ ...params })}`),
  getStats: () => http.get<TodoStats>(`${BASE}/stats`),
  create: (data: CreateTodoRequest) => http.post<Todo>(BASE, data),
  update: (id: number, data: UpdateTodoRequest) => http.put<Todo>(`${BASE}/${id}`, data),
  remove: (id: number) => http.delete(`${BASE}/${id}`),
}
