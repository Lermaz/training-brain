<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ApiError, todosApi } from '@/api/todos'
import type { Todo } from '@/types/todo'

const todos = ref<Todo[]>([])
const newTitle = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

function showError(e: unknown) {
  if (e instanceof ApiError && e.errors) {
    error.value = Object.values(e.errors).flat().join(' ')
  } else {
    error.value = e instanceof Error ? e.message : 'Error inesperado'
  }
}

async function load() {
  loading.value = true
  error.value = null
  try {
    todos.value = await todosApi.getAll()
  } catch (e) {
    showError(e)
  } finally {
    loading.value = false
  }
}

async function add() {
  const title = newTitle.value.trim()
  if (!title) return
  error.value = null
  try {
    const created = await todosApi.create({ title })
    todos.value.unshift(created)
    newTitle.value = ''
  } catch (e) {
    showError(e)
  }
}

async function toggle(todo: Todo) {
  error.value = null
  try {
    const updated = await todosApi.update(todo.id, {
      title: todo.title,
      isDone: !todo.isDone,
    })
    Object.assign(todo, updated)
  } catch (e) {
    showError(e)
  }
}

async function remove(todo: Todo) {
  error.value = null
  try {
    await todosApi.remove(todo.id)
    todos.value = todos.value.filter((t) => t.id !== todo.id)
  } catch (e) {
    showError(e)
  }
}

onMounted(load)
</script>

<template>
  <section class="todos">
    <h1>Todos</h1>

    <form @submit.prevent="add">
      <input v-model="newTitle" placeholder="Nueva tarea" maxlength="200" />
      <button type="submit">Agregar</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading">Cargando...</p>

    <ul v-else>
      <li v-for="todo in todos" :key="todo.id">
        <label>
          <input type="checkbox" :checked="todo.isDone" @change="toggle(todo)" />
          <span :class="{ done: todo.isDone }">{{ todo.title }}</span>
        </label>
        <button @click="remove(todo)">Eliminar</button>
      </li>
    </ul>

    <p v-if="!loading && todos.length === 0">No hay tareas todavía.</p>
  </section>
</template>

<style scoped>
.todos { max-width: 480px; margin: 2rem auto; }
form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
form input { flex: 1; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 0.4rem 0; }
.done { text-decoration: line-through; opacity: 0.6; }
.error { color: #c0392b; }
</style>