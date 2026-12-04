import { ref } from 'vue'
import { defineStore } from 'pinia'

export type TodoFilter = 'all' | 'pending' | 'done'

export const useFilterStore = defineStore('filter', () => {
  const current = ref<TodoFilter>('all')

  function set(filter: TodoFilter) {
    current.value = filter
  }

  return { current, set }
})
