// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import TodoList from '@/components/TodoList.vue'
import { useTodosStore } from '@/stores/todos'
import type { Todo } from '@/types/todo'

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 1,
    title: 'Tarea',
    isDone: false,
    createdAt: '2026-12-03T10:00:00Z',
    ...overrides,
  }
}

function setup(state: { items?: Todo[]; loading?: boolean; error?: string | null } = {}) {
  const pinia = createTestingPinia({
    createSpy: vi.fn,
    initialState: {
      todos: { items: [], loading: false, error: null, ...state },
    },
  })
  const store = useTodosStore(pinia)
  const wrapper = mount(TodoList, { global: { plugins: [pinia] } })
  return { wrapper, store }
}

describe('TodoList', () => {
  it('pide las tareas al montarse', () => {
    const { store } = setup()

    expect(store.fetchAll).toHaveBeenCalledTimes(1)
  })

  it('muestra "Cargando..." cuando el store está cargando', () => {
    const { wrapper } = setup({ loading: true })

    expect(wrapper.text()).toContain('Cargando...')
  })

  it('renderiza las tareas y el resumen', () => {
    const { wrapper } = setup({
      items: [
        makeTodo({ id: 1, title: 'Primera', isDone: true }),
        makeTodo({ id: 2, title: 'Segunda' }),
      ],
    })

    expect(wrapper.findAll('li')).toHaveLength(2)
    expect(wrapper.text()).toContain('1 pendientes · 1 completadas')
  })

  it('muestra el error del store', () => {
    const { wrapper } = setup({ error: 'Sin conexión' })

    expect(wrapper.find('.error').text()).toBe('Sin conexión')
  })

  it('envía el título al store y limpia el input si add devuelve true', async () => {
    const { wrapper, store } = setup()
    vi.mocked(store.add).mockResolvedValue(true)

    const input = wrapper.find('form input')
    await input.setValue('Nueva')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(store.add).toHaveBeenCalledWith('Nueva')
    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('conserva el texto del input si add devuelve false', async () => {
    const { wrapper, store } = setup()
    vi.mocked(store.add).mockResolvedValue(false)

    const input = wrapper.find('form input')
    await input.setValue('Algo')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect((input.element as HTMLInputElement).value).toBe('Algo')
  })

  it('llama a toggle y remove con los datos correctos', async () => {
    const { wrapper, store } = setup({ items: [makeTodo({ id: 7 })] })

    await wrapper.find('input[type="checkbox"]').trigger('change')
    await wrapper.find('li button').trigger('click')

    expect(store.toggle).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }))
    expect(store.remove).toHaveBeenCalledWith(7)
  })
})