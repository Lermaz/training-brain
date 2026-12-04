export interface Todo {
  id: number
  title: string
  isDone: boolean
  createdAt: string
}

export interface CreateTodoRequest {
  title: string
}

export interface UpdateTodoRequest {
  title: string
  isDone: boolean
}
