// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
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
  const pinia = createPinia()
  setActivePinia(pinia)
  return mount(TodoList, { global: { plugins: [pinia] } })
}

describe('TodoList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('muestra "Cargando..." mientras llegan los datos', async () => {
    api.getAll.mockReturnValue(new Promise(() => {})) // nunca resuelve

    const wrapper = mountList()
    await nextTick()
    
    expect(wrapper.text()).toContain('Cargando...')
  })

  it('renderiza las tareas y el resumen', async () => {
    api.getAll.mockResolvedValue([
      makeTodo({ id: 1, title: 'Primera', isDone: true }),
      makeTodo({ id: 2, title: 'Segunda' }),
    ])

    const wrapper = mountList()
    await flushPromises()

    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.text()).toContain('Primera')
    expect(wrapper.text()).toContain('1 pendientes · 1 completadas')
  })

  it('muestra un mensaje cuando no hay tareas', async () => {
    api.getAll.mockResolvedValue([])

    const wrapper = mountList()
    await flushPromises()

    expect(wrapper.text()).toContain('No hay tareas todavía.')
  })

  it('muestra el error si la carga falla', async () => {
    api.getAll.mockRejectedValue(new Error('Sin conexión'))

    const wrapper = mountList()
    await flushPromises()

    expect(wrapper.find('.error').text()).toBe('Sin conexión')
  })

  it('agrega una tarea y limpia el input', async () => {
    api.getAll.mockResolvedValue([])
    api.create.mockResolvedValue(makeTodo({ id: 5, title: 'Nueva' }))

    const wrapper = mountList()
    await flushPromises()

    const input = wrapper.find('form input')
    await input.setValue('Nueva')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(api.create).toHaveBeenCalledWith({ title: 'Nueva' })
    expect(wrapper.findAll('li')).toHaveLength(1)
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('conserva el texto del input y muestra el error si el backend rechaza la tarea', async () => {
    api.getAll.mockResolvedValue([])
    api.create.mockRejectedValue(
      new ApiError(400, 'Validation failed', { Title: ['El título es muy largo.'] }),
    )

    const wrapper = mountList()
    await flushPromises()

    const input = wrapper.find('form input')
    await input.setValue('Algo')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('.error').text()).toBe('El título es muy largo.')
    expect((input.element as HTMLInputElement).value).toBe('Algo')
  })

  it('marca una tarea como completada al usar el checkbox', async () => {
    const todo = makeTodo({ id: 1, isDone: false })
    api.getAll.mockResolvedValue([todo])
    api.update.mockResolvedValue({ ...todo, isDone: true })

    const wrapper = mountList()
    await flushPromises()

    await wrapper.find('input[type="checkbox"]').trigger('change')
    await flushPromises()

    expect(api.update).toHaveBeenCalledWith(1, { title: 'Tarea', isDone: true })
    expect(wrapper.find('span').classes()).toContain('done')
  })

  it('elimina una tarea', async () => {
    api.getAll.mockResolvedValue([makeTodo({ id: 1 })])
    api.remove.mockResolvedValue(undefined)

    const wrapper = mountList()
    await flushPromises()

    await wrapper.find('li button').trigger('click')
    await flushPromises()

    expect(api.remove).toHaveBeenCalledWith(1)
    expect(wrapper.findAll('li')).toHaveLength(0)
  })
})