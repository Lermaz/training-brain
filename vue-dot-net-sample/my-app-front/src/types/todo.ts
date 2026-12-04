import type { components } from '@/types/api'

export type Todo = components['schemas']['TodoResponse']
export type CreateTodoRequest = components['schemas']['CreateTodoRequest']
export type UpdateTodoRequest = components['schemas']['UpdateTodoRequest']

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
