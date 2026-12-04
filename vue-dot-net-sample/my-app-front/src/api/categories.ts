import { http } from '@/api/http'
import type { CategorySummary } from '@/types/category'

export const categoriesApi = {
  getAll: () => http.get<CategorySummary[]>('/api/categories'),
}
