import type { components } from '@/types/api'

type Schemas = components['schemas']

export type Todo = Schemas['TodoResponse']
export type CreateTodoRequest = Schemas['CreateTodoRequest']
export type UpdateTodoRequest = Schemas['UpdateTodoRequest']
export type TodoPage = Schemas['PagedResponseOfTodoResponse']
export type TodoStats = Schemas['TodoStatsResponse']

export interface TodoListParams {
  page?: number
  pageSize?: number
  isDone?: boolean | null
  categoryId?: number | null
  search?: string
}

// export interface Todo {
//   id: number
//   title: string
//   isDone: boolean
//   createdAt: string
// }

// export interface CreateTodoRequest {
//   title: string
// }

// export interface UpdateTodoRequest {
//   title: string
//   isDone: boolean
// }
