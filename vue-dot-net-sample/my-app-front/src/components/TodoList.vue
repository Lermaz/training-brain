<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategoriesQuery } from '@/composables/useCategories'
import {
  useAddTodo,
  useRemoveTodo,
  useTodoStatsQuery,
  useTodosQuery,
  useToggleTodo,
} from '@/composables/useTodos'
import { useFilterStore, type StatusFilter } from '@/stores/filter'
import { getErrorMessage } from '@/utils/errors'

const filterStore = useFilterStore()
const { status, categoryId, page, queryParams } = storeToRefs(filterStore)

const { data, isPending, isPlaceholderData, error: loadError } = useTodosQuery(queryParams)
const { data: stats } = useTodoStatsQuery()
const { data: categories } = useCategoriesQuery()
const add = useAddTodo()
const toggle = useToggleTodo()
const remove = useRemoveTodo()

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'done', label: 'Completadas' },
]

const newTitle = ref('')
const newCategoryId = ref<number | null>(null)

const items = computed(() => data.value?.items ?? [])
const totalPages = computed(() => data.value?.totalPages ?? 0)

const categoryFilter = computed({
  get: () => categoryId.value,
  set: (value: number | null) => filterStore.setCategory(value),
})

const errorMessage = computed(() => {
  const e = loadError.value ?? add.error.value ?? toggle.error.value ?? remove.error.value
  return e ? getErrorMessage(e) : null
})

// Si al borrar la última tarea de una página esta deja de existir, retrocede
watch(
  () => data.value?.totalPages,
  (total) => {
    if (total && page.value > total) filterStore.setPage(total)
  },
)

function submit() {
  const title = newTitle.value.trim()
  if (!title) return
  add.mutate(
    { title, categoryId: newCategoryId.value },
    {
      onSuccess: () => {
        newTitle.value = ''
      },
    },
  )
}
</script>

<template>
  <section class="todos">
    <h1>Todos</h1>

    <form @submit.prevent="submit">
      <input v-model="newTitle" placeholder="Nueva tarea" maxlength="200" />
      <select v-model="newCategoryId" aria-label="Categoría de la nueva tarea">
        <option :value="null">Sin categoría</option>
        <option v-for="c in categories ?? []" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <button type="submit" :disabled="add.isPending.value">Agregar</button>
    </form>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="isPending">Cargando...</p>

    <template v-else>
      <p class="summary">
        {{ stats?.pending ?? 0 }} pendientes · {{ stats?.done ?? 0 }} completadas
      </p>

      <div class="filters">
        <button
          v-for="o in statusOptions"
          :key="o.value"
          type="button"
          :data-test="`filter-${o.value}`"
          :class="{ active: status === o.value }"
          @click="filterStore.setStatus(o.value)"
        >
          {{ o.label }}
        </button>

        <select v-model="categoryFilter" aria-label="Filtrar por categoría">
          <option :value="null">Todas las categorías</option>
          <option v-for="c in categories ?? []" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>

      <ul :class="{ stale: isPlaceholderData }">
        <li v-for="todo in items" :key="todo.id">
          <label>
            <input type="checkbox" :checked="todo.isDone" @change="toggle.mutate(todo)" />
            <span :class="{ done: todo.isDone }">{{ todo.title }}</span>
            <small v-if="todo.category" class="tag">{{ todo.category.name }}</small>
          </label>
          <button @click="remove.mutate(todo.id)">Eliminar</button>
        </li>
      </ul>

      <p v-if="stats?.total === 0">No hay tareas todavía.</p>
      <p v-else-if="items.length === 0">No hay tareas con estos filtros.</p>

      <nav v-if="totalPages > 1" class="pager">
        <button data-test="prev" :disabled="page <= 1" @click="filterStore.setPage(page - 1)">
          Anterior
        </button>
        <span>Página {{ page }} de {{ totalPages }}</span>
        <button
          data-test="next"
          :disabled="page >= totalPages || isPlaceholderData"
          @click="filterStore.setPage(page + 1)"
        >
          Siguiente
        </button>
      </nav>
    </template>
  </section>
</template>

<style scoped>
.todos {
  max-width: 520px;
  margin: 2rem auto;
}
form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
form input {
  flex: 1;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  display: flex;
  justify-content: space-between;
  padding: 0.4rem 0;
}
.stale {
  opacity: 0.5;
}
.done {
  text-decoration: line-through;
  opacity: 0.6;
}
.tag {
  margin-left: 0.5rem;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  background: #e8eef7;
}
.summary {
  opacity: 0.7;
  font-size: 0.9rem;
}
.filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  align-items: center;
}
.filters .active {
  font-weight: bold;
  text-decoration: underline;
}
.pager {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  margin-top: 1rem;
}
.error {
  color: #c0392b;
}
</style>
