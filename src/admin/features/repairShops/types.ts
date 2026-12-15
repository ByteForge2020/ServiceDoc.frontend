import type { ShopCountry } from '../../../app/shop/shopCountry'

export interface RepairShop {
  id: string
  name: string
  subdomainName: string
  address: string | null
  phone: string | null
  createdAt: string
  timeZoneId: string
  languageId: string
  country: ShopCountry
}

export interface RepairShopPayload {
  name: string
  subdomainName: string
  address: string | null
  phone: string | null
  timeZoneId: string
  languageId: string
  country: ShopCountry
}
