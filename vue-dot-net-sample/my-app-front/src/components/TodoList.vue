<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAddTodo, useRemoveTodo, useTodosQuery, useToggleTodo } from '@/composables/useTodos'
import { useFilterStore, type TodoFilter } from '@/stores/filter'
import { getErrorMessage } from '@/utils/errors'

const { data, isPending, error: loadError } = useTodosQuery()
const add = useAddTodo()
const toggle = useToggleTodo()
const remove = useRemoveTodo()

const filterStore = useFilterStore()
const { current } = storeToRefs(filterStore)

const filters: { value: TodoFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'done', label: 'Completadas' },
]

const newTitle = ref('')

const items = computed(() => data.value ?? [])
const pendingCount = computed(() => items.value.filter((t) => !t.isDone).length)
const doneCount = computed(() => items.value.filter((t) => t.isDone).length)

const visible = computed(() => {
  if (current.value === 'pending') return items.value.filter((t) => !t.isDone)
  if (current.value === 'done') return items.value.filter((t) => t.isDone)
  return items.value
})

const errorMessage = computed(() => {
  const e = loadError.value ?? add.error.value ?? toggle.error.value ?? remove.error.value
  return e ? getErrorMessage(e) : null
})

function submit() {
  const title = newTitle.value.trim()
  if (!title) return
  add.mutate(title, {
    onSuccess: () => {
      newTitle.value = ''
    },
  })
}
</script>

<template>
  <section class="todos">
    <h1>Todos</h1>

    <form @submit.prevent="submit">
      <input v-model="newTitle" placeholder="Nueva tarea" maxlength="200" />
      <button type="submit" :disabled="add.isPending.value">Agregar</button>
    </form>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
    <p v-if="isPending">Cargando...</p>

    <template v-else>
      <p class="summary">{{ pendingCount }} pendientes · {{ doneCount }} completadas</p>

      <div class="filters">
        <button
          v-for="f in filters"
          :key="f.value"
          type="button"
          :data-test="`filter-${f.value}`"
          :class="{ active: current === f.value }"
          @click="filterStore.set(f.value)"
        >
          {{ f.label }}
        </button>
      </div>

      <ul>
        <li v-for="todo in visible" :key="todo.id">
          <label>
            <input type="checkbox" :checked="todo.isDone" @change="toggle.mutate(todo)" />
            <span :class="{ done: todo.isDone }">{{ todo.title }}</span>
          </label>
          <button @click="remove.mutate(todo.id)">Eliminar</button>
        </li>
      </ul>

      <p v-if="items.length === 0">No hay tareas todavía.</p>
      <p v-else-if="visible.length === 0">No hay tareas en este filtro.</p>
    </template>
  </section>
</template>

<style scoped>
.todos {
  max-width: 480px;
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
.done {
  text-decoration: line-through;
  opacity: 0.6;
}
.summary {
  opacity: 0.7;
  font-size: 0.9rem;
}
.filters {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.filters .active {
  font-weight: bold;
  text-decoration: underline;
}
.error {
  color: #c0392b;
}
</style>
