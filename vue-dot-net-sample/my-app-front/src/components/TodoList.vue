<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useTodosStore } from '@/stores/todos'

const store = useTodosStore()
const { items, loading, error, pendingCount, doneCount } = storeToRefs(store)

const newTitle = ref('')

async function submit() {
  const ok = await store.add(newTitle.value)
  if (ok) newTitle.value = ''
}

onMounted(store.fetchAll)
</script>

<template>
  <section class="todos">
    <h1>Todos</h1>

    <form @submit.prevent="submit">
      <input v-model="newTitle" placeholder="Nueva tarea" maxlength="200" />
      <button type="submit">Agregar</button>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading">Cargando...</p>

    <template v-else>
      <p class="summary">{{ pendingCount }} pendientes · {{ doneCount }} completadas</p>

      <ul>
        <li v-for="todo in items" :key="todo.id">
          <label>
            <input type="checkbox" :checked="todo.isDone" @change="store.toggle(todo)" />
            <span :class="{ done: todo.isDone }">{{ todo.title }}</span>
          </label>
          <button @click="store.remove(todo.id)">Eliminar</button>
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
