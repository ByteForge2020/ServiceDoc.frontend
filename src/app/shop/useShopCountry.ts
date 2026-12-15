import { useShopSettingsQuery } from './queries'
import type { ShopCountry } from './shopCountry'

export function useShopCountry(): ShopCountry {
  const { data } = useShopSettingsQuery()
  return data?.country ?? 'Russia'
}
