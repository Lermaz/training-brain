import type { components } from '@/types/api'

type Schemas = components['schemas']

export type Category = Schemas['CategoryResponse']
export type CategorySummary = Schemas['CategorySummaryResponse']
