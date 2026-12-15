/** The country a shop works in, chosen in the admin panel. It decides the phone mask. */
export type ShopCountry = 'Russia' | 'UnitedStates' | 'Kazakhstan'

/** The admin panel is English only, so the names are not translated. */
export const SHOP_COUNTRY_OPTIONS: { value: ShopCountry; label: string }[] = [
  { value: 'Russia', label: 'Russia' },
  { value: 'UnitedStates', label: 'United States' },
  { value: 'Kazakhstan', label: 'Kazakhstan' },
]
