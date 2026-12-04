import { describe, expect, it } from 'vitest'
import { toQueryString } from '@/api/query'

describe('toQueryString', () => {
  it('serializa los valores definidos', () => {
    expect(toQueryString({ page: 2, isDone: false })).toBe('?page=2&isDone=false')
  })

  it('omite null, undefined y strings vacíos', () => {
    expect(toQueryString({ page: 1, categoryId: null, search: '', x: undefined })).toBe('?page=1')
  })

  it('devuelve un string vacío si no queda nada', () => {
    expect(toQueryString({ categoryId: null })).toBe('')
  })
})
