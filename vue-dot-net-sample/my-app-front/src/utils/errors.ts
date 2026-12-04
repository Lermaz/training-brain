import { ApiError } from '@/api/http'

export function getErrorMessage(e: unknown): string {
  if (e instanceof ApiError && e.errors) {
    return Object.values(e.errors).flat().join(' ')
  }
  return e instanceof Error ? e.message : 'Error inesperado'
}
