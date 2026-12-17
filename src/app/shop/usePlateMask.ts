import { DEFAULT_PLATE_COUNTRY, isPlateFitting, type PlateCountry } from '../../utils/plateMask'
import { useShopCountry } from './useShopCountry'

/** The plate mask and its country picker are for the shops of Russia only; the others type a plate freely. */
export function usePlateMaskAvailable(): boolean {
  return useShopCountry() === 'Russia'
}

/** A plate the chosen mask cannot hold blocks Save. Without the mask (other shops, "None") anything goes. */
export function useIsPlateValid(vehicle: { licensePlate: string; plateCountry: PlateCountry }): boolean {
  const maskAvailable = usePlateMaskAvailable()

  return !maskAvailable || isPlateFitting(vehicle.licensePlate, vehicle.plateCountry)
}

/**
 * The country to draw a saved plate by. A plate saved before the country was kept has none; in a shop of Russia it was typed
 * the way the form still reads it (as a Russian one), so it is drawn so too, and falls back to the plain tag if it does not fit.
 */
export function usePlateDrawCountry(country: PlateCountry | null): PlateCountry | null {
  const maskAvailable = usePlateMaskAvailable()

  return country ?? (maskAvailable ? DEFAULT_PLATE_COUNTRY : null)
}
