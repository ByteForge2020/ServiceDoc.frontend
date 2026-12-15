import { formatPhone } from '../../utils/phoneMask'
import { useShopCountry } from './useShopCountry'

/** Shows a saved number ("+79991234567") the way the shop's country writes it; an empty one stays empty. */
export function useFormatPhone(): (phone: string | null | undefined) => string {
  const country = useShopCountry()

  return (phone) => (phone ? formatPhone(phone, country) : '')
}
