<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAddTodo, useRemoveTodo, useTodosQuery, useToggleTodo } from '@/composables/useTodos'
import { getErrorMessage } from '@/utils/errors'

const { data, isPending, error: loadError } = useTodosQuery()
const add = useAddTodo()
const toggle = useToggleTodo()
const remove = useRemoveTodo()

const newTitle = ref('')

const items = computed(() => data.value ?? [])
const pendingCount = computed(() => items.value.filter((t) => !t.isDone).length)
const doneCount = computed(() => items.value.filter((t) => t.isDone).length)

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

      <ul>
        <li v-for="todo in items" :key="todo.id">
          <label>
            <input type="checkbox" :checked="todo.isDone" @change="toggle.mutate(todo)" />
            <span :class="{ done: todo.isDone }">{{ todo.title }}</span>
          </label>
          <button @click="remove.mutate(todo.id)">Eliminar</button>
        </li>
      </ul>

      <p v-if="items.length === 0">No hay tareas todavía.</p>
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
.error {
  color: #c0392b;
}
</style>
