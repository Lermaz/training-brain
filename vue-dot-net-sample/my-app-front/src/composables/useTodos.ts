import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { todosApi } from '@/api/todos'
import type { Todo } from '@/types/todo'

export const todoKeys = {
  all: ['todos'] as const,
}

export function useTodosQuery() {
  return useQuery({
    queryKey: todoKeys.all,
    queryFn: () => todosApi.getAll(),
  })
}

export function useAddTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (title: string) => todosApi.create({ title }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

export function useToggleTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (todo: Todo) =>
      todosApi.update(todo.id, {
        title: todo.title,
        isDone: !todo.isDone,
        categoryId: todo.category?.id ?? null,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

export function useRemoveTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => todosApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  })
}
