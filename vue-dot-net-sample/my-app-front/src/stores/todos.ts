import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { todosApi } from '@/api/todos'
import type { Todo } from '@/types/todo'
import { getErrorMessage } from '@/utils/errors'

export const useTodosStore = defineStore('todos', () => {
  const items = ref<Todo[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const pendingCount = computed(() => items.value.filter((t) => !t.isDone).length)
  const doneCount = computed(() => items.value.filter((t) => t.isDone).length)

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      items.value = await todosApi.getAll()
    } catch (e) {
      error.value = getErrorMessage(e)
    } finally {
      loading.value = false
    }
  }

  async function add(title: string) {
    const clean = title.trim()
    if (!clean) return false
    error.value = null
    try {
      const created = await todosApi.create({ title: clean })
      items.value.unshift(created)
      return true
    } catch (e) {
      error.value = getErrorMessage(e)
      return false
    }
  }

  async function toggle(todo: Todo) {
    error.value = null
    try {
      const updated = await todosApi.update(todo.id, {
        title: todo.title,
        isDone: !todo.isDone,
      })
      const index = items.value.findIndex((t) => t.id === updated.id)
      if (index !== -1) items.value[index] = updated
    } catch (e) {
      error.value = getErrorMessage(e)
    }
  }

  async function remove(id: number) {
    error.value = null
    try {
      await todosApi.remove(id)
      items.value = items.value.filter((t) => t.id !== id)
    } catch (e) {
      error.value = getErrorMessage(e)
    }
  }

  function clearError() {
    error.value = null
  }

  return {
    items,
    loading,
    error,
    pendingCount,
    doneCount,
    fetchAll,
    add,
    toggle,
    remove,
    clearError,
  }
})
