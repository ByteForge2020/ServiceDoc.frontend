import type { ShopSettings } from '../../../app/shop/shopApi'
import type { ShopCountry } from '../../../app/shop/shopCountry'

export const MIN_TAX_PERCENT = 1
export const MAX_TAX_PERCENT = 99
/** The only rates a shop of Russia can pick; the server holds the same list. */
export const RUSSIAN_VAT_RATES = [5, 7, 10, 22]

export interface TaxFormState {
  enabled: boolean
  percent: string
}

export function taxToFormState(settings: ShopSettings): TaxFormState {
  return {
    enabled: settings.priceIncludesTax,
    percent: settings.taxPercent !== null ? String(settings.taxPercent) : '',
  }
}

export function parseTaxPercent(value: string): number | null {
  const parsed = value === '' ? NaN : Number(value)
  return Number.isInteger(parsed) && parsed >= MIN_TAX_PERCENT && parsed <= MAX_TAX_PERCENT ? parsed : null
}

// The rate is only required while the setting is on; it is kept (when valid) while off so it can be re-enabled.
export function isTaxInvalid(form: TaxFormState, country: ShopCountry): boolean {
  if (!form.enabled) return false
  const percent = parseTaxPercent(form.percent)

  return percent === null || (country === 'Russia' && !RUSSIAN_VAT_RATES.includes(percent))
}

export function isTaxDirty(form: TaxFormState, saved: ShopSettings): boolean {
  return form.enabled !== saved.priceIncludesTax || parseTaxPercent(form.percent) !== saved.taxPercent
}

/** The rate open work orders carry: the percent while tax is on, none while it is off (a kept percent changes nothing). */
export function effectiveTaxRate(form: TaxFormState): number | null {
  return form.enabled ? parseTaxPercent(form.percent) : null
}

export function savedTaxRate(saved: ShopSettings): number | null {
  return saved.priceIncludesTax ? saved.taxPercent : null
}
