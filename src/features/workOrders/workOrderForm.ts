import { DateTime } from 'luxon'
import type { EstimateMasterListItem, EstimateType } from '../../api/estimateMasterListApi'
import type { DiscountType } from '../../app/shop/shopApi'
import { DEFAULT_PLATE_COUNTRY } from '../../utils/plateMask'
import type { Customer } from '../customers/types'
import type { Vehicle } from '../vehicles/types'
import type { CustomerFormState } from './components/CustomerInformationCard'
import type { VehicleFormState } from './components/VehicleInformationCard'
import type { ExecutorShare } from './executorShares'
import type {
  CustomerPayload,
  EstimateItem,
  EstimateItemPayload,
  EstimateStatus,
  SparePart,
  SparePartPayload,
  VehiclePayload,
} from './types'

export const EMPTY_CUSTOMER: CustomerFormState = {
  customerId: null,
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
}

export const EMPTY_VEHICLE: VehicleFormState = {
  vehicleId: null,
  brandId: null,
  brandName: '',
  modelId: null,
  modelName: '',
  year: null,
  vin: '',
  licensePlate: '',
  plateCountry: DEFAULT_PLATE_COUNTRY,
  mileage: '',
}

/**
 * The form's mileage field is the visit's own reading: it starts empty for a picked vehicle (its last known reading is only a
 * hint), so an order never silently repeats the previous reading. A vehicle keeps no mileage of its own.
 */
export function orderVehicleToFormState(vehicle: Vehicle | null, orderMileage: number | null): VehicleFormState {
  if (!vehicle) {
    return EMPTY_VEHICLE
  }

  return {
    ...vehicleToFormState(vehicle),
    mileage: orderMileage != null ? String(orderMileage) : '',
    knownMileage: vehicle.lastMileage,
    knownMileageAt: vehicle.lastMileageAt,
  }
}

export function buildOrderMileage(vehicle: VehicleFormState): number | null {
  return vehicle.mileage.trim() ? Number(vehicle.mileage) : null
}

/**
 * The promised ready time as the two inputs hold it: a calendar day ("2026-12-10") and minutes since midnight, both in the
 * shop's zone. Plain values rather than a DateTime so the form's saved snapshot compares by what was picked.
 */
export interface PromisedFormState {
  date: string | null
  minutes: number | null
}

export const EMPTY_PROMISED: PromisedFormState = { date: null, minutes: null }

export function promisedToFormState(promisedAt: string | null, zone: string): PromisedFormState {
  if (!promisedAt) {
    return EMPTY_PROMISED
  }

  const local = DateTime.fromISO(promisedAt, { zone: 'utc' }).setZone(zone)

  return { date: local.toISODate(), minutes: local.hour * 60 + local.minute }
}

/** The date or the time alone says nothing: a promise needs both, so a half-filled one blocks Save. */
export function isPromisedIncomplete(promised: PromisedFormState): boolean {
  return (promised.date === null) !== (promised.minutes === null)
}

export function buildPromisedAt(promised: PromisedFormState, zone: string): string | null {
  if (promised.date === null || promised.minutes === null) {
    return null
  }

  return DateTime.fromISO(promised.date, { zone })
    .set({ hour: Math.floor(promised.minutes / 60), minute: promised.minutes % 60 })
    .toUTC()
    .toISO()
}

export function customerToFormState(customer: Customer | null): CustomerFormState {
  if (!customer) {
    return EMPTY_CUSTOMER
  }

  return {
    customerId: customer.id,
    firstName: customer.firstName,
    lastName: customer.lastName,
    email: customer.email ?? '',
    phone: customer.phone ?? '',
  }
}

export function vehicleToFormState(vehicle: Vehicle | null): VehicleFormState {
  if (!vehicle) {
    return EMPTY_VEHICLE
  }

  return {
    vehicleId: vehicle.id,
    brandId: vehicle.brandId,
    brandName: vehicle.brandName ?? '',
    modelId: vehicle.modelId,
    modelName: vehicle.modelName ?? '',
    year: vehicle.year,
    vin: vehicle.vin ?? '',
    licensePlate: vehicle.licensePlate ?? '',
    plateCountry: vehicle.licensePlateCountry ?? DEFAULT_PLATE_COUNTRY,
    mileage: '',
  }
}

export function buildCustomerPayload(customer: CustomerFormState): CustomerPayload | null {
  const hasAnyField =
    !!customer.customerId ||
    !!customer.firstName.trim() ||
    !!customer.lastName.trim() ||
    !!customer.email.trim() ||
    !!customer.phone.trim()

  if (!hasAnyField) {
    return null
  }

  return {
    customerId: customer.customerId,
    firstName: customer.firstName.trim() || null,
    lastName: customer.lastName.trim() || null,
    email: customer.email.trim() || null,
    phone: customer.phone.trim() || null,
  }
}

/** `plateMask` is whether the shop uses the plate countries: elsewhere the plate is free text and has no country. */
export function buildVehiclePayload(vehicle: VehicleFormState, plateMask: boolean): VehiclePayload | null {
  const hasAnyField =
    !!vehicle.vehicleId ||
    !!vehicle.brandId ||
    !!vehicle.modelId ||
    vehicle.year != null ||
    !!vehicle.vin.trim() ||
    !!vehicle.licensePlate.trim()

  if (!hasAnyField) {
    return null
  }

  return {
    vehicleId: vehicle.vehicleId,
    brandId: vehicle.brandId,
    modelId: vehicle.modelId,
    year: vehicle.year,
    vin: vehicle.vin.trim() || null,
    licensePlate: vehicle.licensePlate.trim() || null,
    licensePlateCountry: plateMask && vehicle.licensePlate.trim() ? vehicle.plateCountry : null,
  }
}

export interface EstimateItemRow {
  key: string
  id: string | null
  /** `Draft` is an item in the estimate, `Rejected` one taken out of it. A rejected item is counted nowhere (see `isCountedItem`). */
  status: EstimateStatus
  name: string
  type: EstimateType
  hours: string
  priceHr: string
  /** Price of one unit: typed for a Fixed item, hours x rate (read-only) for an Hourly one. */
  price: string
  /** The price typed while the row was Fixed, kept while it is Hourly so switching back restores it. Not saved. */
  fixedPrice: string | null
  /** Whole number, at least 1. */
  quantity: string
  /** A percent or a money amount, depending on the work order's discount type. */
  discount: string
  /** Calculated (read-only): price x quantity minus the discount. The server recalculates it on save. */
  total: string
  /** Employees doing this item: empty, or whole-percent shares adding up to 100 (see executorShares). */
  executors: ExecutorShare[]
  /** Why the item was rejected (optional). Only meaningful while `status` is `Rejected`: the payload drops it otherwise. */
  rejectionReason: string
}

// Type/Hours/PriceHr/Price of a master list item, copied into a new row. The row is not linked to the master
// item afterwards, so editing it never changes the master list.
export type EstimateItemDefaults = Pick<EstimateMasterListItem, 'type' | 'hours' | 'priceHr' | 'price'>

function numberToField(value: number | null | undefined): string {
  return value != null ? String(value) : ''
}

export function createEstimateItemRow(name = '', defaults?: EstimateItemDefaults): EstimateItemRow {
  // Quantity 1 and no discount: the total is just the price.
  const price = numberToField(defaults?.price)
  const type = defaults?.type ?? 'Fixed'

  return {
    key: crypto.randomUUID(),
    id: null,
    status: 'Draft',
    name,
    type,
    hours: numberToField(defaults?.hours),
    priceHr: numberToField(defaults?.priceHr),
    price,
    fixedPrice: type === 'Fixed' ? price : null,
    quantity: '1',
    discount: '',
    total: price,
    executors: [],
    rejectionReason: '',
  }
}

export function estimateItemsToFormState(items: EstimateItem[]): EstimateItemRow[] {
  return [...items]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => {
      const type = item.type ?? 'Fixed'
      const price = item.price != null ? String(item.price) : ''

      return {
        key: item.id,
        id: item.id,
        status: item.status,
        name: item.name,
        type,
        hours: item.hours != null ? String(item.hours) : '',
        priceHr: item.priceHr != null ? String(item.priceHr) : '',
        price,
        // An Hourly item's stored price is hours x rate: a typed Fixed price is not kept anywhere once saved.
        fixedPrice: type === 'Fixed' ? price : null,
        quantity: String(item.quantity),
        discount: item.discount != null ? String(item.discount) : '',
        total: item.total != null ? String(item.total) : '',
        executors: (item.executors ?? []).map(({ userId, percent }) => ({ userId, percent })),
        rejectionReason: item.rejectionReason ?? '',
      }
    })
}

// Accepts a decimal comma too, since shops type "1,5" as often as "1.5".
export function toNullableNumber(value: string): number | null {
  const trimmed = value.trim().replace(',', '.')
  if (!trimmed) {
    return null
  }

  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : null
}

/** The fields that decide how an estimate row (or work catalog row) is priced; all as typed in the inputs. */
export interface EstimateAmountFields {
  type: EstimateType
  hours: string
  priceHr: string
  price: string
  /** The price typed while the row was Fixed, remembered while it is Hourly (null: none to restore). Never saved. */
  fixedPrice: string | null
}

/**
 * Hours x hourly rate, rounded to cents. An empty hours or rate counts as zero; the price stays empty only when both
 * are empty. Mirrors the server (EstimateAmounts.ResolvePrice), which has the final say.
 */
export function calculateHourlyPrice(hours: string, priceHr: string): string {
  const h = toNullableNumber(hours)
  const p = toNullableNumber(priceHr)

  if (h === null && p === null) {
    return ''
  }

  return String(Math.round((h ?? 0) * (p ?? 0) * 100) / 100)
}

/**
 * Applies an edit to a row's type/hours/rate/price and returns the patch to store. For an Hourly row the price is
 * recalculated whenever the type, hours or rate changes; for a Fixed row hours and rate are kept untouched and the
 * typed-in price stands. The typed Fixed price is also remembered in `fixedPrice` while the row is Hourly (whose
 * `price` is then hours x rate), so switching Fixed -> Hourly -> Fixed brings the typed price back. A row that was never
 * Fixed has none to restore and keeps the hourly price as its starting Fixed price.
 */
export function resolveAmountPatch<T extends EstimateAmountFields>(row: T, patch: Partial<T>): Partial<T> {
  const next = { ...row, ...patch }
  const recalculates = 'type' in patch || 'hours' in patch || 'priceHr' in patch

  if (next.type === 'Hourly') {
    const fixedPrice = row.type === 'Fixed' ? row.price : row.fixedPrice
    const price = recalculates ? calculateHourlyPrice(next.hours, next.priceHr) : next.price

    return { ...patch, price, fixedPrice } as Partial<T>
  }

  // Back to Fixed from Hourly: the price typed before, if there was one.
  const price = row.type === 'Hourly' && 'type' in patch ? (row.fixedPrice ?? row.price) : next.price

  return { ...patch, price, fixedPrice: price } as Partial<T>
}

/**
 * Whether an estimate item takes part in any calculation (the sum, the tax, the PDF): everything except a rejected item.
 * Every sum over estimate items must go through this, so a rejected item is never counted anywhere.
 */
export function isCountedItem(item: Pick<EstimateItemRow, 'status'>): boolean {
  return item.status !== 'Rejected'
}

/**
 * Tax contained in a total that includes it: total x rate / (100 + rate), rounded to cents (a total of 110 at 10%
 * holds 10). Empty
 * without a total or without a rate. The server works it out the same way; nothing about tax is saved.
 */
export function calculateTax(total: string, taxPercent: number | null): string {
  const value = toNullableNumber(total)

  return value === null || taxPercent === null ? '' : String(Math.round((value * taxPercent * 100) / (100 + taxPercent)) / 100)
}

type EstimateLineFields = Pick<EstimateItemRow, 'price' | 'quantity' | 'discount'>

/** The quantity as a whole number of at least 1; anything else counts as 1. */
function quantityValue(row: Pick<EstimateItemRow, 'quantity'>): number {
  const value = Math.floor(toNullableNumber(row.quantity) ?? 1)

  return value >= 1 ? value : 1
}

/** Price x quantity, rounded to cents, before any discount. null while the row has no price. */
export function calculateLineAmount(row: EstimateLineFields): number | null {
  const price = toNullableNumber(row.price)

  return price === null ? null : Math.round(price * quantityValue(row) * 100) / 100
}

/** What the discount takes off, in money: a percent of the line amount, or the fixed amount itself. 0 without one. */
export function calculateDiscountAmount(row: EstimateLineFields, discountType: DiscountType): number {
  const amount = calculateLineAmount(row)
  const discount = toNullableNumber(row.discount) ?? 0

  if (amount === null) {
    return 0
  }

  return discountType === 'Percent' ? Math.round(amount * Math.min(discount, 100)) / 100 : discount
}

/** Line amount minus the discount, never below zero. Empty without a price. Mirrors the server, which has the final say. */
export function calculateLineTotal(row: EstimateLineFields, discountType: DiscountType): string {
  const amount = calculateLineAmount(row)

  if (amount === null) {
    return ''
  }

  return String(Math.max(0, Math.round((amount - calculateDiscountAmount(row, discountType)) * 100) / 100))
}

/**
 * Applies an edit to an estimate row and returns the patch to store: an Hourly row's price follows hours x rate, and the
 * total is recalculated from price, quantity and discount. Tax is not part of a row: it is worked out from the total
 * at the order's tax rate wherever it is shown.
 */
export function resolveItemPatch(
  row: EstimateItemRow,
  patch: Partial<EstimateItemRow>,
  discountType: DiscountType,
): Partial<EstimateItemRow> {
  const amounts = resolveAmountPatch(row, patch)

  return { ...amounts, total: calculateLineTotal({ ...row, ...amounts }, discountType) }
}

export function buildEstimateItemsPayload(rows: EstimateItemRow[]): EstimateItemPayload[] {
  return rows.map((row) => ({
    id: row.id,
    status: row.status,
    name: row.name.trim(),
    type: row.type,
    hours: toNullableNumber(row.hours),
    priceHr: toNullableNumber(row.priceHr),
    price: toNullableNumber(row.price),
    quantity: quantityValue(row),
    discount: toNullableNumber(row.discount),
    executors: row.executors.map(({ userId, percent }) => ({ userId, percent })),
    rejectionReason: row.status === 'Rejected' ? row.rejectionReason.trim() || null : null,
  }))
}

// Products are free-form rows, one per product on the order; there is no master list behind them.
export interface SparePartRow {
  key: string
  /** Server id of a saved product; null until it is saved. Sent back so the server keeps the same record. */
  id: string | null
  name: string
  partNumber: string
  qty: string
  availQty: string
  costU: string
  priceU: string
}

export function createSparePartRow(): SparePartRow {
  return {
    key: crypto.randomUUID(),
    id: null,
    name: '',
    partNumber: '',
    qty: '1',
    availQty: '',
    costU: '',
    priceU: '',
  }
}

export function sparePartsToFormState(spareParts: SparePart[]): SparePartRow[] {
  return [...spareParts]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((part) => ({
      key: part.id,
      id: part.id,
      name: part.name,
      partNumber: part.partNumber ?? '',
      qty: part.qty != null ? String(part.qty) : '',
      availQty: part.availQty != null ? String(part.availQty) : '',
      costU: part.costU != null ? String(part.costU) : '',
      priceU: part.priceU != null ? String(part.priceU) : '',
    }))
}

// A row the user added but never typed into (apart from the default quantity) carries no information.
export function isSparePartRowBlank(row: SparePartRow): boolean {
  return (
    !row.name.trim() &&
    !row.partNumber.trim() &&
    !row.availQty.trim() &&
    !row.costU.trim() &&
    !row.priceU.trim() &&
    (!row.qty.trim() || row.qty.trim() === '1')
  )
}

// Rows with data but no name cannot be saved; the backend rejects them too.
export function isSparePartRowMissingName(row: SparePartRow): boolean {
  return !row.name.trim() && !isSparePartRowBlank(row)
}

export function sparePartRowTotal(row: SparePartRow): number | null {
  const qty = toNullableNumber(row.qty)
  const price = toNullableNumber(row.priceU)

  return qty != null && price != null ? Math.round(qty * price * 100) / 100 : null
}

export function buildSparePartsPayload(rows: SparePartRow[]): SparePartPayload[] {
  return rows
    .filter((row) => !isSparePartRowBlank(row))
    .map((row) => ({
      id: row.id,
      name: row.name.trim(),
      partNumber: row.partNumber.trim() || null,
      qty: toNullableNumber(row.qty),
      availQty: toNullableNumber(row.availQty),
      costU: toNullableNumber(row.costU),
      priceU: toNullableNumber(row.priceU),
    }))
}
