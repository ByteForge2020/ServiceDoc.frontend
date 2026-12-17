// Kept local on purpose: this entry must not import anything of the staff app (see the lint rule in eslint.config.js).
import type { PlateCountry } from '../components/LicensePlate'

export type PublicPhaseType = 'None' | 'NoPhase' | 'Closed'
export type PublicDiscountType = 'Percent' | 'Fixed'

/** What the customer's page shows. Rejected estimate items are not in it, and the totals leave them out. */
export interface PublicOrder {
  /** The shop's culture ("ru-RU"): the page is written in its language. */
  languageCode: string
  timeZoneId: string
  shop: { name: string; address: string | null; phone: string | null; phoneFormatted: string | null }
  orderNumber: string
  phaseName: string
  phaseType: PublicPhaseType
  openedAt: string
  closedAt: string | null
  promisedAt: string | null
  updatedAt: string
  vehicle: {
    brand: string | null
    model: string | null
    year: number | null
    licensePlate: string | null
    licensePlateCountry: PlateCountry | null
  } | null
  discountType: PublicDiscountType
  works: PublicWork[]
  parts: PublicPart[]
  worksTotal: number
  /** The tax inside the works' prices; null when the order has none. */
  tax: number | null
  partsTotal: number
  grandTotal: number
}

export interface PublicWork {
  name: string
  quantity: number
  discount: number | null
  total: number | null
}

export interface PublicPart {
  name: string
  partNumber: string | null
  qty: number | null
  priceU: number | null
  total: number | null
}
