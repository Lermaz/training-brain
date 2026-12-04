import { useQuery } from '@tanstack/vue-query'
import { categoriesApi } from '@/api/categories'

export const categoryKeys = {
  all: ['categories'] as const,
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: () => categoriesApi.getAll(),
    staleTime: 5 * 60_000,
  })
}
