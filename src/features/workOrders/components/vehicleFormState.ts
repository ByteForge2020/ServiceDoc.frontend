import { DEFAULT_PLATE_COUNTRY } from '../../../utils/plateMask'
import type { Vehicle } from '../../vehicles/types'
import type { VehicleFormState } from './VehicleInformationCard'

export function vehicleToFormState(vehicle: Vehicle, visitMileage?: boolean): VehicleFormState {
  return {
    vehicleId: vehicle.id,
    brandId: vehicle.brandId,
    brandName: vehicle.brandName ?? '',
    modelId: vehicle.modelId,
    modelName: vehicle.modelName ?? '',
    year: vehicle.year,
    vin: vehicle.vin ?? '',
    licensePlate: vehicle.licensePlate ?? '',
    plateCountry: vehicle.licensePlateCountry ?? DEFAULT_PLATE_COUNTRY,
    mileage: !visitMileage && vehicle.mileage != null ? String(vehicle.mileage) : '',
    knownMileage: vehicle.mileage,
  }
}
