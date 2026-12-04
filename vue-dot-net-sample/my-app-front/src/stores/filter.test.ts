import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFilterStore } from '@/stores/filter'

describe('useFilterStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('arranca en "all"', () => {
    expect(useFilterStore().current).toBe('all')
  })

  it('cambia el filtro con set', () => {
    const store = useFilterStore()

    store.set('pending')
    expect(store.current).toBe('pending')

    store.set('done')
    expect(store.current).toBe('done')
  })
})
