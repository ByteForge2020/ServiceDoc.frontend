import type { PlateCountry } from '../../utils/plateMask'

export interface Vehicle {
  id: string
  customerId: string | null
  brandId: string | null
  brandName: string | null
  modelId: string | null
  modelName: string | null
  year: number | null
  vin: string | null
  licensePlate: string | null
  /** The format the plate was typed in; null for a plate saved before the country was kept. */
  licensePlateCountry: PlateCountry | null
  mileage: number | null
}

export type NextServiceBasis = 'Months' | 'Mileage'

/** What the vehicles grid shows; `nextServiceDate` and `lastServiceDate` are plain dates (yyyy-MM-dd), not instants. */
export interface VehicleListItem {
  id: string
  brandName: string | null
  modelName: string | null
  year: number | null
  licensePlate: string | null
  licensePlateCountry: PlateCountry | null
  vin: string | null
  customerName: string | null
  customerPhone: string | null
  lastServiceDate: string | null
  nextServiceDate: string | null
  avgKmPerDay: number | null
  nextServiceRuleId: string | null
  nextServiceBasis: NextServiceBasis | null
  /** The shop's name for the priority; null when there is no next service date. */
  priorityName: string | null
  /** A key of the fixed priority palette. */
  priorityColor: string | null
  overdue: boolean
}

/** How many vehicles one priority (or "none") holds, for the current search. `key` is what the priority filter takes. */
export interface VehiclePrioritySummary {
  key: string
  name: string | null
  colorKey: string | null
  count: number
}

export interface VehiclePage {
  items: VehicleListItem[]
  totalCount: number
  page: number
  pageSize: number
  summary: VehiclePrioritySummary[]
}

/** The order of one of the shop's priorities (as text), or 'none' for vehicles without a date. */
export type VehiclePriorityFilter = string
export type SortDir = 'asc' | 'desc'

export interface VehicleSearchParams {
  page: number
  pageSize: number
  priority?: VehiclePriorityFilter
  search?: string
  sortDir: SortDir
  brandIds?: string[]
  modelIds?: string[]
}

/** The makes and models the shop's vehicles actually have: the choices of the list's filters. */
export interface VehicleFilterOptions {
  brands: { id: string; name: string }[]
  models: { id: string; brandId: string; name: string }[]
}
