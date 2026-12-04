import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFilterStore } from '@/stores/filter'

describe('useFilterStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('arranca sin filtros y en la página 1', () => {
    const store = useFilterStore()

    expect(store.status).toBe('all')
    expect(store.categoryId).toBeNull()
    expect(store.page).toBe(1)
  })

  it('traduce el estado a parámetros de la API', () => {
    const store = useFilterStore()

    store.setStatus('pending')
    store.setCategory(3)
    expect(store.queryParams).toEqual({ page: 1, pageSize: 10, isDone: false, categoryId: 3 })

    store.setStatus('done')
    expect(store.queryParams.isDone).toBe(true)

    store.setStatus('all')
    expect(store.queryParams.isDone).toBeNull()
  })

  it('vuelve a la página 1 al cambiar un filtro', () => {
    const store = useFilterStore()

    store.setPage(3)
    store.setStatus('done')
    expect(store.page).toBe(1)

    store.setPage(3)
    store.setCategory(2)
    expect(store.page).toBe(1)
  })

  it('no permite páginas menores a 1', () => {
    const store = useFilterStore()

    store.setPage(0)

    expect(store.page).toBe(1)
  })
})
