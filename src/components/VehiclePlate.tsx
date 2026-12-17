import { usePlateDrawCountry } from '../app/shop/usePlateMask'
import { LicensePlate } from './LicensePlate'
import type { PlateCountry } from '../utils/plateMask'

interface VehiclePlateProps {
  value: string
  /** The country saved with the vehicle's plate; null for a plate saved before it was kept. */
  country: PlateCountry | null
}

/** The framed plate of a saved vehicle, in the staff app: the plate of a vehicle without a country is drawn by the shop's default. */
export function VehiclePlate({ value, country }: VehiclePlateProps) {
  return <LicensePlate value={value} country={usePlateDrawCountry(country)} />
}
