import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { todosApi } from '@/api/todos'
import type { CreateTodoRequest, Todo, TodoListParams } from '@/types/todo'

export const todoKeys = {
  all: ['todos'] as const,
  list: (params: TodoListParams) => ['todos', 'list', params] as const,
  stats: ['todos', 'stats'] as const,
}

export function useTodosQuery(params: MaybeRefOrGetter<TodoListParams>) {
  return useQuery({
    queryKey: computed(() => todoKeys.list(toValue(params))),
    queryFn: () => todosApi.getPage(toValue(params)),
    placeholderData: keepPreviousData,
  })
}

export function useTodoStatsQuery() {
  return useQuery({
    queryKey: todoKeys.stats,
    queryFn: () => todosApi.getStats(),
  })
}

export function useAddTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTodoRequest) => todosApi.create(data),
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
