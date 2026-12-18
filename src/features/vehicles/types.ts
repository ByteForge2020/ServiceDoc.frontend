import type { PhaseSystemType } from '../../api/phasesApi'
import type { PlateCountry } from '../../utils/plateMask'
import type { Customer } from '../customers/types'
import type { CustomerPayload, VehiclePayload } from '../workOrders/types'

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
  /**
   * The reading of the vehicle's newest order that has one, and that order's date. A vehicle has no mileage of its own:
   * every reading belongs to a visit. Filled by the vehicle's own endpoints; null inside an order or an appointment.
   */
  lastMileage: number | null
  lastMileageAt: string | null
}

/** A vehicle with its owner (null for a vehicle saved without one): what the vehicle's own page edits. */
export interface VehicleDetails {
  vehicle: Vehicle
  customer: Customer | null
}

/** The vehicle's id is the address's; `customer` edits its current owner, or makes one for a vehicle that has none. */
/** A service the customer rejected on one of the vehicle's orders. */
export interface RejectedService {
  id: string
  workOrderId: string
  orderNumber: string
  phaseName: string
  phaseType: PhaseSystemType
  serviceName: string
  rejectionReason: string | null
  openedAt: string
  closedAt: string | null
}

export interface RejectedServicePage {
  items: RejectedService[]
  totalCount: number
  page: number
  pageSize: number
}

export interface UpdateVehicleRequest {
  vehicle: VehiclePayload
  customer: CustomerPayload | null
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
