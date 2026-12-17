import { useTranslation } from 'react-i18next'
import { useFormatPhone } from '../../../../app/shop/useFormatPhone'
import type { DiscountType } from '../../../../app/shop/shopApi'
import { useShopTimeZone } from '../../../../app/shop/useShopTimeZone'
import { formatShopDateTime } from '../../../../utils/formatShopDateTime'

const NBSP = ' '

/**
 * Words a value of the activity log by the field it belongs to. The server stores numbers, dates and enum names in a plain
 * form; what the user reads (a price with its currency, a date in the shop's zone, a status in their language) is made here.
 * A field that is not listed is text and is shown as it is.
 */
export function useActivityValueFormat(discountType: DiscountType): (field: string | null, value: string | null) => string {
  const { t, i18n } = useTranslation()
  const zone = useShopTimeZone()
  const formatPhone = useFormatPhone()

  const number = (value: string) => {
    const parsed = Number(value)

    return Number.isFinite(parsed) ? parsed.toLocaleString(i18n.language, { maximumFractionDigits: 2 }) : value
  }
  const withUnit = (value: string, unit: string) => `${number(value)}${NBSP}${unit}`
  const currency = t('estimate.currencyShort')

  return (field, value) => {
    if (value === null) {
      return '—'
    }

    switch (field) {
      case 'promisedAt':
        return formatShopDateTime(value, zone)
      case 'customerPhone':
        return formatPhone(value)
      case 'vehicleLicensePlateCountry':
        return t(`plateCountries.${value}`, { defaultValue: value })
      case 'status':
        return t(`workOrderActivity.estimateStatus.${value}`, { defaultValue: value })
      case 'type':
        return value === 'Hourly' ? t('estimate.typeHourly') : t('estimate.typeFixed')
      // An item's amount, when it is added or removed as a whole, has no field.
      case null:
      case 'price':
      case 'costU':
      case 'priceU':
        return withUnit(value, currency)
      case 'priceHr':
        return withUnit(value, t('estimate.currencyPerHour'))
      case 'hours':
        return withUnit(value, t('estimate.hoursShort'))
      case 'mileage':
        return withUnit(value, t('workOrderActivity.km'))
      case 'taxPercent':
        return `${number(value)}%`
      case 'discount':
        return discountType === 'Percent' ? `${number(value)}%` : withUnit(value, currency)
      case 'quantity':
      case 'qty':
      case 'availQty':
        return number(value)
      default:
        return value
    }
  }
}
