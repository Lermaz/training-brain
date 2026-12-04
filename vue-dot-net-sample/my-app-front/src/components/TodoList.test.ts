// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import TodoList from '@/components/TodoList.vue'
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

function mountList() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return mount(TodoList, {
    global: { plugins: [[VueQueryPlugin, { queryClient }]] },
  })
}

describe('TodoList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('muestra "Cargando..." mientras llegan los datos', () => {
    api.getAll.mockReturnValue(new Promise(() => {}))

    const wrapper = mountList()

    expect(wrapper.text()).toContain('Cargando...')
  })

  it('renderiza las tareas y el resumen', async () => {
    api.getAll.mockResolvedValue([
      makeTodo({ id: 1, title: 'Primera', isDone: true }),
      makeTodo({ id: 2, title: 'Segunda' }),
    ])

    const wrapper = mountList()

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(2))
    expect(wrapper.text()).toContain('1 pendientes · 1 completadas')
  })

  it('muestra el error si la carga falla', async () => {
    api.getAll.mockRejectedValue(new Error('Sin conexión'))

    const wrapper = mountList()

    await vi.waitFor(() => expect(wrapper.find('.error').text()).toBe('Sin conexión'))
  })

  it('agrega una tarea, limpia el input y refresca la lista', async () => {
    api.getAll
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([makeTodo({ id: 5, title: 'Nueva' })])
    api.create.mockResolvedValue(makeTodo({ id: 5, title: 'Nueva' }))

    const wrapper = mountList()
    await vi.waitFor(() => expect(wrapper.text()).toContain('No hay tareas todavía.'))

    const input = wrapper.find('form input')
    await input.setValue('Nueva')
    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))
    expect(api.create).toHaveBeenCalledWith({ title: 'Nueva' })
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('conserva el input y muestra el error si el backend rechaza la tarea', async () => {
    api.getAll.mockResolvedValue([])
    api.create.mockRejectedValue(
      new ApiError(400, 'Validation failed', { Title: ['El título es muy largo.'] }),
    )

    const wrapper = mountList()
    await flushPromises()

    const input = wrapper.find('form input')
    await input.setValue('Algo')
    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.find('.error').text()).toBe('El título es muy largo.'))
    expect((input.element as HTMLInputElement).value).toBe('Algo')
  })

  it('llama a update y remove con los datos correctos', async () => {
    const todo = makeTodo({ id: 7, title: 'X' })
    api.getAll.mockResolvedValue([todo])
    api.update.mockResolvedValue({ ...todo, isDone: true })
    api.remove.mockResolvedValue(undefined)

    const wrapper = mountList()
    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))

    await wrapper.find('input[type="checkbox"]').trigger('change')
    await vi.waitFor(() => expect(api.update).toHaveBeenCalledWith(7, { title: 'X', isDone: true }))

    await wrapper.find('li button').trigger('click')
    await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith(7))
  })
})
