import type { Vehicle } from './types'

/** "Toyota 105 2025, В334ВВ 27 / JDJWNEFBNDNSNSSN": the car, then what identifies it; whatever is missing is left out. */
export function vehicleSubject(vehicle: Pick<Vehicle, 'brandName' | 'modelName' | 'year' | 'licensePlate' | 'vin'>): string {
  const car = [vehicle.brandName, vehicle.modelName, vehicle.year].filter(Boolean).join(' ')
  const identifiers = [vehicle.licensePlate, vehicle.vin].filter(Boolean).join(' / ')

  return [car, identifiers].filter(Boolean).join(', ')
}
