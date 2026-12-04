import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useTodosStore } from '@/stores/todos'
import { todosApi } from '@/api/todos'
import { ApiError } from '@/api/http'
import type { Todo } from '@/types/todo'

vi.mock('@/api/todos', () => ({
  todosApi: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

const api = vi.mocked(todosApi)

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 1,
    title: 'Tarea',
    isDone: false,
    createdAt: '2026-12-03T10:00:00Z',
    ...overrides,
  }
}

describe('useTodosStore', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    setActivePinia(createPinia())
  })

  describe('fetchAll', () => {
    it('carga las tareas y apaga loading', async () => {
      api.getAll.mockResolvedValue([makeTodo({ id: 1 }), makeTodo({ id: 2 })])
      const store = useTodosStore()

      await store.fetchAll()

      expect(store.items).toHaveLength(2)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })

    it('guarda el error y apaga loading si la API falla', async () => {
      api.getAll.mockRejectedValue(new Error('Sin conexión'))
      const store = useTodosStore()

      await store.fetchAll()

      expect(store.items).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBe('Sin conexión')
    })
  })

  describe('add', () => {
    it('recorta el título, agrega la tarea al inicio y devuelve true', async () => {
      api.create.mockResolvedValue(makeTodo({ id: 2, title: 'Nueva' }))
      const store = useTodosStore()
      store.items = [makeTodo({ id: 1 })]

      const ok = await store.add('  Nueva  ')

      expect(api.create).toHaveBeenCalledWith({ title: 'Nueva' })
      expect(ok).toBe(true)
      expect(store.items.map((t) => t.id)).toEqual([2, 1])
    })

    it('no llama a la API si el título está vacío', async () => {
      const store = useTodosStore()

      const ok = await store.add('   ')

      expect(ok).toBe(false)
      expect(api.create).not.toHaveBeenCalled()
    })

    it('muestra los errores de validación del backend y devuelve false', async () => {
      api.create.mockRejectedValue(
        new ApiError(400, 'Validation failed', { Title: ['El título es muy largo.'] }),
      )
      const store = useTodosStore()

      const ok = await store.add('x')

      expect(ok).toBe(false)
      expect(store.error).toBe('El título es muy largo.')
      expect(store.items).toEqual([])
    })
  })

  describe('toggle', () => {
    it('invierte isDone y reemplaza el elemento con la respuesta del servidor', async () => {
      const original = makeTodo({ id: 1, isDone: false })
      api.update.mockResolvedValue({ ...original, isDone: true })
      const store = useTodosStore()
      store.items = [original]

      await store.toggle(original)

      expect(api.update).toHaveBeenCalledWith(1, { title: 'Tarea', isDone: true })
      expect(store.items[0]?.isDone).toBe(true)
    })

    it('deja la lista intacta y guarda el error si falla', async () => {
      const original = makeTodo()
      api.update.mockRejectedValue(new Error('Falló'))
      const store = useTodosStore()
      store.items = [original]

      await store.toggle(original)

      expect(store.items[0]?.isDone).toBe(false)
      expect(store.error).toBe('Falló')
    })
  })

  describe('remove', () => {
    it('quita la tarea de la lista', async () => {
      api.remove.mockResolvedValue(undefined)
      const store = useTodosStore()
      store.items = [makeTodo({ id: 1 }), makeTodo({ id: 2 })]

      await store.remove(1)

      expect(api.remove).toHaveBeenCalledWith(1)
      expect(store.items.map((t) => t.id)).toEqual([2])
    })

    it('conserva la tarea si la API falla', async () => {
      api.remove.mockRejectedValue(new Error('Falló'))
      const store = useTodosStore()
      store.items = [makeTodo({ id: 1 })]

      await store.remove(1)

      expect(store.items).toHaveLength(1)
      expect(store.error).toBe('Falló')
    })
  })

  describe('getters', () => {
    it('cuenta pendientes y completadas', () => {
      const store = useTodosStore()
      store.items = [
        makeTodo({ id: 1, isDone: true }),
        makeTodo({ id: 2, isDone: false }),
        makeTodo({ id: 3, isDone: false }),
      ]

      expect(store.pendingCount).toBe(2)
      expect(store.doneCount).toBe(1)
    })
  })
})
