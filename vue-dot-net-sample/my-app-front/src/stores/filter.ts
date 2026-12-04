import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { TodoListParams } from '@/types/todo'

export type StatusFilter = 'all' | 'pending' | 'done'

const PAGE_SIZE = 10

export const useFilterStore = defineStore('filter', () => {
  const status = ref<StatusFilter>('all')
  const categoryId = ref<number | null>(null)
  const page = ref(1)

  const queryParams = computed<TodoListParams>(() => ({
    page: page.value,
    pageSize: PAGE_SIZE,
    isDone: status.value === 'all' ? null : status.value === 'done',
    categoryId: categoryId.value,
  }))

  function setStatus(value: StatusFilter) {
    status.value = value
    page.value = 1
  }

  function setCategory(value: number | null) {
    categoryId.value = value
    page.value = 1
  }

  function setPage(value: number) {
    page.value = Math.max(1, value)
  }

  return { status, categoryId, page, queryParams, setStatus, setCategory, setPage }
})
