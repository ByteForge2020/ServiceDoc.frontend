import type { EstimateType } from '../../api/estimateMasterListApi'
import type { PhaseSystemType } from '../../api/phasesApi'
import type { DiscountType } from '../../app/shop/shopApi'
import type { PlateCountry } from '../../utils/plateMask'
import type { Customer } from '../customers/types'
import type { Vehicle } from '../vehicles/types'

export interface CustomerPayload {
  customerId: string | null
  firstName: string | null
  lastName: string | null
  email: string | null
  phone: string | null
}

export interface VehiclePayload {
  vehicleId: string | null
  brandId: string | null
  modelId: string | null
  year: number | null
  vin: string | null
  licensePlate: string | null
  licensePlateCountry: PlateCountry | null
}

export type EstimateStatus = 'Draft' | 'Approved' | 'Rejected'

export interface EstimateItemExecutor {
  userId: string
  percent: number
}

export interface EstimateItemPayload {
  id: string | null
  status: EstimateStatus
  name: string
  type: EstimateType
  hours: number | null
  priceHr: number | null
  /** Price of one unit. Only read for a Fixed item; an Hourly item's price is hours x rate. */
  price: number | null
  /** Whole number, at least 1. */
  quantity: number
  /** A percent or a money amount, depending on the work order's discountType. */
  discount: number | null
  /** Who does the item. Empty, or whole-percent shares that add up to 100. */
  executors: EstimateItemExecutor[]
  /** Why the item was rejected; only sent (and returned) for a rejected item. */
  rejectionReason: string | null
}

export interface EstimateItem extends EstimateItemPayload {
  id: string
  sortOrder: number
  /** Calculated by the server: price x quantity minus the discount. Never sent back. */
  total: number | null
}

export interface SparePartPayload {
  /** Id of a saved product so the server updates it in place; null for a new product. */
  id: string | null
  name: string
  partNumber: string | null
  qty: number | null
  availQty: number | null
  costU: number | null
  priceU: number | null
}

export interface SparePart extends SparePartPayload {
  id: string
  sortOrder: number
}

export interface CreateWorkOrderRequest {
  /** Typed (up to 15 characters) while the shop's automatic numbering is off; null with it on, the server numbers the order. */
  orderNumber: string | null
  phaseId: string | null
  notes: string | null
  customer: CustomerPayload | null
  vehicle: VehiclePayload | null
  estimateItems: EstimateItemPayload[]
  spareParts: SparePartPayload[]
  /** The vehicle's odometer reading at this visit, in km. */
  mileage: number | null
  /** UTC instant the customer was promised the vehicle back; null for no promise. */
  promisedAt: string | null
  /** The employee answerable for the order; null for none. */
  responsibleUserId: string | null
}

/** The order number is not part of it: a saved work order's number can't be changed. */
export interface UpdateWorkOrderRequest {
  phaseId: string | null
  notes: string | null
  customer: CustomerPayload | null
  vehicle: VehiclePayload | null
  estimateItems: EstimateItemPayload[]
  spareParts: SparePartPayload[]
  mileage: number | null
  promisedAt: string | null
  responsibleUserId: string | null
}

export interface JobSummary {
  id: string
  descriptions: string[]
  assignedUserName: string
  scheduledTime: string
  scheduledDurationMinutes: number
  /** The job is in a slot with a bay booking: deleting it can take the slot along. */
  hasLinked: boolean
  /** The other employees who have a job in the same slot: deleting the slot takes their jobs along. */
  otherTechnicianNames?: string[]
  /** The name of the bay booked in the same slot. */
  serviceBayName?: string
}

export interface ServiceBayBookingSummary {
  id: string
  serviceBayName: string
  /** The bay was deleted: the booking is kept, but the bay is no longer in the calendar, so it can't be edited. */
  isServiceBayDeleted: boolean
  descriptions: string[]
  scheduledTime: string
  scheduledDurationMinutes: number
  /** The booking is in a slot with employees' jobs: deleting it can take the slot along. */
  hasLinked: boolean
}

export interface WorkOrder {
  id: string
  repairShopId: string
  orderNumber: string
  customerId: string | null
  customerName: string | null
  customer: Customer | null
  vehicleId: string | null
  vehicleDescription: string | null
  vehicle: Vehicle | null
  phaseId: string
  phaseName: string
  phaseType: PhaseSystemType
  notes: string | null
  openedAt: string
  closedAt: string | null
  /** The vehicle's odometer reading at this visit, in km. */
  mileage: number | null
  /** Who closed the order; null for an open one, and for one closed before this was recorded. */
  closedByName: string | null
  /** In the "Closed Order" phase: the order accepts no changes until it is returned to work. */
  isClosed: boolean
  createdAt: string
  /** Last change by a user (an edit, a phase change, closing, reopening); equals `createdAt` until then. */
  updatedAt: string
  /** The appointment the order was made from; null for an order created directly. */
  appointmentId: string | null
  appointmentNumber: string | null
  promisedAt: string | null
  responsibleUserId: string | null
  /** The shop's discount type when the order was created; applies to every item's discount. */
  discountType: DiscountType
  /**
   * The order's tax rate in percent, null for none. Item taxes are worked out from it, never stored: an open order
   * follows the shop's rate, a closed one keeps the rate it was closed with.
   */
  taxPercent: number | null
  /** The estimate's total without tax: every item but the rejected ones (see `isCountedItem`). */
  estimateTotal: number
  estimateItems: EstimateItem[]
  spareParts: SparePart[]
  jobs: JobSummary[]
  serviceBayBookings: ServiceBayBookingSummary[]
}

export interface WorkOrderPage {
  items: WorkOrder[]
  totalCount: number
  /** The page actually returned (1-based); the server moves a request past the last page back to the last page. */
  page: number
  pageSize: number
}

export interface WorkOrderBoardColumn {
  phaseId: string
  phaseName: string
  systemType: PhaseSystemType
  /** The phase was deleted: it still holds the orders it had, but nothing can be moved into it. */
  isDeleted: boolean
  /** Every order the filter leaves in the phase; `items` holds only the first `columnLimit` of them. */
  totalCount: number
  items: WorkOrder[]
}

export interface WorkOrderBoard {
  columns: WorkOrderBoardColumn[]
  columnLimit: number
}

/** What the list narrows to. The dates are UTC instants of a half-open range [from, to). */
export interface WorkOrderListFilters {
  search?: string
  phaseIds?: string[]
  openedFrom?: string
  openedTo?: string
  responsibleUserIds?: string[]
  /** Only the orders of this vehicle (the list takes it; the board does not). */
  vehicleId?: string
}

export interface WorkOrderSummary {
  id: string
  orderNumber: string
  /** Who the order is for and what car: in the pickers' lists (search results show why an order matched). */
  customerName?: string | null
  vehicleDescription?: string | null
}

export type WorkOrderActivityType = 'Created' | 'Updated' | 'Closed' | 'Reopened' | 'LinkShared' | 'LinkRevoked'
export type WorkOrderActivitySubject = 'Order' | 'EstimateItem' | 'Product'
export type WorkOrderActivityAction = 'Changed' | 'Added' | 'Removed'

/**
 * One thing a user action changed. `field` is the key of the label in `workOrderActivity.fields` (null when an item was added
 * or removed as a whole). Values are texts as they were at the time; `useActivityValueFormat` words the numbers, dates and enum names.
 * For an added item `newValue` is its amount, for a removed one `oldValue` is.
 */
export interface WorkOrderActivityChange {
  subject: WorkOrderActivitySubject
  action: WorkOrderActivityAction
  field: string | null
  itemName: string | null
  oldValue: string | null
  newValue: string | null
}

export interface WorkOrderActivity {
  id: string
  type: WorkOrderActivityType
  createdAt: string
  /** Null for an action of the system (the shop's tax rate moving every open order, ...). */
  userName: string | null
  changes: WorkOrderActivityChange[]
}

/** The working short link of an order; the address is built from `token` and the app's own origin. */
export interface WorkOrderShareLink {
  token: string
  createdAt: string
  /** How many times the customer's page was opened (the shop's own previews included). */
  viewCount: number
  lastViewedAt: string | null
}

export interface WorkOrderActivityPage {
  items: WorkOrderActivity[]
  totalCount: number
  /** The page actually returned (1-based); the server moves a request past the last page back to the last page. */
  page: number
  pageSize: number
}
