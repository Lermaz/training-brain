import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, http } from '@/api/http'

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockReset()
})

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('http', () => {
  it('devuelve el JSON en respuestas exitosas', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: 1 }]))

    const data = await http.get<{ id: number }[]>('/api/todos')

    expect(data).toEqual([{ id: 1 }])
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    )
  })

  it('envía el cuerpo como JSON en POST', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }, 201))

    await http.post('/api/todos', { title: 'Hola' })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/todos',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ title: 'Hola' }) }),
    )
  })

  it('devuelve undefined en respuestas 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(http.delete('/api/todos/1')).resolves.toBeUndefined()
  })

  it('lanza ApiError con los errores de validación en un 400', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ title: 'Validation failed', errors: { Title: ['Requerido.'] } }, 400),
    )

    const error = (await http
      .post('/api/todos', { title: '' })
      .catch((e) => e)) as ApiError

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.errors).toEqual({ Title: ['Requerido.'] })
  })

  it('lanza ApiError con statusText si el cuerpo no es JSON', async () => {
    fetchMock.mockResolvedValue(
      new Response('Bad gateway', { status: 502, statusText: 'Bad Gateway' }),
    )

    const error = (await http.get('/api/todos').catch((e) => e)) as ApiError

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(502)
    expect(error.message).toBe('Bad Gateway')
  })
})
