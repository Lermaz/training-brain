// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { createTestingPinia } from '@pinia/testing'
import TodoList from '@/components/TodoList.vue'
import { useFilterStore, type StatusFilter } from '@/stores/filter'
import { todosApi } from '@/api/todos'
import { categoriesApi } from '@/api/categories'
import { ApiError } from '@/api/http'
import type { Todo, TodoPage } from '@/types/todo'

vi.mock('@/api/todos', () => ({
  todosApi: {
    getPage: vi.fn(),
    getStats: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

vi.mock('@/api/categories', () => ({
  categoriesApi: { getAll: vi.fn() },
}))

const api = vi.mocked(todosApi)
const categories = vi.mocked(categoriesApi)

function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 1,
    title: 'Tarea',
    isDone: false,
    category: null,
    createdAt: '2026-12-03T10:00:00Z',
    ...overrides,
  }
}

function makePage(items: Todo[], overrides: Partial<TodoPage> = {}): TodoPage {
  return {
    items,
    page: 1,
    pageSize: 10,
    totalCount: items.length,
    totalPages: items.length ? 1 : 0,
    ...overrides,
  }
}

type FilterState = { status: StatusFilter; categoryId: number | null; page: number }

function mountList(filter: Partial<FilterState> = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const pinia = createTestingPinia({
    createSpy: vi.fn,
    initialState: { filter: { current: filter } },
  })
  return mount(TodoList, {
    global: { plugins: [pinia, [VueQueryPlugin, { queryClient }]] },
  })
}

describe('TodoList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    // Valores por defecto: sin ellos, una query cuyo mock devuelve undefined falla
    api.getStats.mockResolvedValue({ total: 0, pending: 0, done: 0 })
    categories.getAll.mockResolvedValue([])
  })

  it('muestra "Cargando..." mientras llegan los datos', () => {
    api.getPage.mockReturnValue(new Promise(() => {}))

    const wrapper = mountList()

    expect(wrapper.text()).toContain('Cargando...')
  })

  it('renderiza las tareas y el resumen', async () => {
    api.getPage.mockResolvedValue(makePage([
      makeTodo({ id: 1, title: 'Primera', isDone: true }),
      makeTodo({ id: 2, title: 'Segunda' }),
    ]))

    const wrapper = mountList()

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(2))
    expect(wrapper.text()).toContain('1 pendientes · 1 completadas')
  })

  it('muestra el error si la carga falla', async () => {
    api.getPage.mockRejectedValue(new Error('Sin conexión'))

    const wrapper = mountList()

    await vi.waitFor(() => expect(wrapper.find('.error').text()).toBe('Sin conexión'))
  })

  it('agrega una tarea, limpia el input y refresca la lista', async () => {
    api.getPage
      .mockResolvedValueOnce(makePage([]))
      .mockResolvedValueOnce(makePage([makeTodo({ id: 5, title: 'Nueva' })]))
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
    api.getPage.mockResolvedValue(makePage([]))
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
    api.getPage.mockResolvedValue(makePage([todo]))
    api.update.mockResolvedValue({ ...todo, isDone: true })
    api.remove.mockResolvedValue(undefined)

    const wrapper = mountList()
    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))

    await wrapper.find('input[type="checkbox"]').trigger('change')
    await vi.waitFor(() => expect(api.update).toHaveBeenCalledWith(7, { title: 'X', isDone: true, categoryId: null }))

    await wrapper.find('li button').trigger('click')
    await vi.waitFor(() => expect(api.remove).toHaveBeenCalledWith(7))
  })
})

describe('filtro', () => {
  const todos = [
    makeTodo({ id: 1, title: 'Hecha', isDone: true }),
    makeTodo({ id: 2, title: 'Pendiente', isDone: false }),
  ]

  it('con "pending" muestra solo las pendientes', async () => {
    api.getPage.mockResolvedValue(makePage(todos))

    const wrapper = mountList({ status: 'pending' })

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))
    expect(wrapper.find('li').text()).toContain('Pendiente')
  })

  it('con "done" muestra solo las completadas', async () => {
    api.getPage.mockResolvedValue(makePage(todos))

    const wrapper = mountList({ status: 'done' })

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))
    expect(wrapper.find('li').text()).toContain('Hecha')
  })

  it('el resumen cuenta todas las tareas aunque haya filtro', async () => {
    api.getPage.mockResolvedValue(makePage(todos))

    const wrapper = mountList({ status: 'done' })

    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))
    expect(wrapper.text()).toContain('1 pendientes · 1 completadas')
  })

  it('avisa cuando el filtro no tiene resultados', async () => {
    api.getPage.mockResolvedValue(makePage([]))

    const wrapper = mountList({ status: 'pending' })

    await vi.waitFor(() => expect(wrapper.text()).toContain('No hay tareas en este filtro.'))
  })

  it('al pulsar un botón llama a set con ese filtro', async () => {
    api.getPage.mockResolvedValue(makePage(todos))

    const wrapper = mountList()
    const filterStore = useFilterStore()
    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(2))

    await wrapper.find('[data-test="filter-done"]').trigger('click')

    expect(filterStore.setCategory).toHaveBeenCalledWith('done')
  })
})

describe('filtros y paginación', () => {
  it('envía a la API los parámetros del filtro activo', async () => {
    api.getPage.mockResolvedValue(makePage([]))

    mountList({ status: 'pending', categoryId: 2 })
    await flushPromises()

    expect(api.getPage).toHaveBeenCalledWith({
      page: 1,
      pageSize: 10,
      isDone: false,
      categoryId: 2,
    })
  })

  it('al pulsar un botón de estado llama a setStatus', async () => {
    api.getPage.mockResolvedValue(makePage([makeTodo()]))

    const wrapper = mountList()
    const filterStore = useFilterStore()
    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))

    await wrapper.find('[data-test="filter-done"]').trigger('click')

    expect(filterStore.setStatus).toHaveBeenCalledWith('done')
  })

  it('muestra la paginación y avanza a la página siguiente', async () => {
    api.getPage.mockResolvedValue(
      makePage([makeTodo()], { totalPages: 3, totalCount: 25 }),
    )

    const wrapper = mountList()
    const filterStore = useFilterStore()
    await vi.waitFor(() => expect(wrapper.text()).toContain('Página 1 de 3'))

    expect(wrapper.find('[data-test="prev"]').attributes('disabled')).toBeDefined()

    await wrapper.find('[data-test="next"]').trigger('click')

    expect(filterStore.setPage).toHaveBeenCalledWith(2)
  })

  it('oculta la paginación si hay una sola página', async () => {
    api.getPage.mockResolvedValue(makePage([makeTodo()]))

    const wrapper = mountList()
    await vi.waitFor(() => expect(wrapper.findAll('li')).toHaveLength(1))

    expect(wrapper.find('.pager').exists()).toBe(false)
  })

  it('distingue "sin tareas" de "sin resultados con estos filtros"', async () => {
    api.getPage.mockResolvedValue(makePage([]))
    api.getStats.mockResolvedValue({ total: 4, pending: 0, done: 4 })

    const wrapper = mountList({ status: 'pending' })

    await vi.waitFor(() =>
      expect(wrapper.text()).toContain('No hay tareas con estos filtros.'),
    )
  })
})

describe('categorías', () => {
  it('muestra la categoría de cada tarea', async () => {
    api.getPage.mockResolvedValue(
      makePage([makeTodo({ category: { id: 1, name: 'Trabajo' } })]),
    )

    const wrapper = mountList()

    await vi.waitFor(() => expect(wrapper.find('.tag').text()).toBe('Trabajo'))
  })

  it('envía la categoría elegida al crear una tarea', async () => {
    api.getPage.mockResolvedValue(makePage([]))
    categories.getAll.mockResolvedValue([{ id: 1, name: 'Trabajo', todoCount: 0 }])
    api.create.mockResolvedValue(makeTodo({ id: 9 }))

    const wrapper = mountList()
    await vi.waitFor(() =>
      expect(wrapper.find('form select').findAll('option')).toHaveLength(2),
    )

    await wrapper.find('form input').setValue('Nueva')
    await wrapper.find('form select').setValue(1)
    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() =>
      expect(api.create).toHaveBeenCalledWith({ title: 'Nueva', categoryId: 1 }),
    )
  })
})