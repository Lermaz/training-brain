import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/http'
import { getErrorMessage } from '@/utils/errors'

describe('getErrorMessage', () => {
  it('une los errores de validación de un ApiError', () => {
    const e = new ApiError(400, 'Validation failed', {
      Title: ['Es requerido.'],
      Other: ['Es inválido.'],
    })

    expect(getErrorMessage(e)).toBe('Es requerido. Es inválido.')
  })

  it('usa el message de un ApiError sin detalles de validación', () => {
    expect(getErrorMessage(new ApiError(500, 'Server Error'))).toBe('Server Error')
  })

  it('usa el message de un Error común', () => {
    expect(getErrorMessage(new Error('Boom'))).toBe('Boom')
  })

  it('devuelve un mensaje genérico con valores desconocidos', () => {
    expect(getErrorMessage('algo raro')).toBe('Error inesperado')
  })
})
