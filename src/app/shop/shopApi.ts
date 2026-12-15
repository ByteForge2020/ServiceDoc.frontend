import { apiClient } from '../../api/apiClient'
import type { ShopCountry } from './shopCountry'

/** How an estimate item's Discount is read: a percent of its amount, or a fixed money amount. */
export type DiscountType = 'Percent' | 'Fixed'

/** How the prefix of an automatically assigned work order or appointment number is made. */
export type NumberPrefixType = 'Custom' | 'CurrentYear' | 'CurrentMonthYear'

/** A shop's automatic numbering of work orders, or of appointments (each has its own). */
export interface NumberingSettings {
  /** On: the server numbers new ones itself. Off: the number is typed when it is created. */
  enabled: boolean
  prefixType: NumberPrefixType
  /** Up to 10 characters; only used while `prefixType` is Custom. */
  customPrefix: string
  /** The start saved in the settings. */
  startFrom: number
  /** What the next one would get right now (never below the highest number already used): what "start from" shows. */
  nextNumber: number
  /** The next number as it would be written, prefix included (e.g. "2026-51"). */
  nextFullNumber: string
}

/** What is saved for a numbering: the form's state. */
export interface NumberingUpdate {
  enabled: boolean
  prefixType: NumberPrefixType
  customPrefix: string
  start: number
}

export interface ShopSettings {
  timeZoneIana: string
  /** The shop's language ("ru-RU"), chosen in the admin panel: the whole app is shown in it. */
  languageCode: string
  /** Chosen in the admin panel; decides the phone mask. */
  country: ShopCountry
  /** When on, the shop's open work orders get their tax calculated from item totals at `taxPercent`. */
  priceIncludesTax: boolean
  /** 1-99. Kept while `priceIncludesTax` is off. */
  taxPercent: number | null
  /** Given to work orders created from now on; existing orders keep theirs. */
  discountType: DiscountType
  orderNumbering: NumberingSettings
}

export interface WorkOrderSettings {
  discountType: DiscountType
  numbering: NumberingUpdate
}

export interface TaxSettings {
  priceIncludesTax: boolean
  taxPercent: number | null
}

export const shopApi = {
  getSettings() {
    return apiClient.get<ShopSettings>('/api/v1/general/shop').then((res) => res.data)
  },

  updateTaxSettings(settings: TaxSettings) {
    return apiClient.put<ShopSettings>('/api/v1/general/shop/tax-settings', settings).then((res) => res.data)
  },

  updateWorkOrderSettings(settings: WorkOrderSettings) {
    return apiClient.put<ShopSettings>('/api/v1/general/shop/work-order-settings', settings).then((res) => res.data)
  },
}
