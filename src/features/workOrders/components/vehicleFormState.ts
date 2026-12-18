import { DEFAULT_PLATE_COUNTRY } from '../../../utils/plateMask'
import type { Vehicle } from '../../vehicles/types'
import type { VehicleFormState } from './VehicleInformationCard'

/** A picked vehicle: its mileage field starts empty (the reading is the visit's own), the last known one is only a hint. */
export function vehicleToFormState(vehicle: Vehicle): VehicleFormState {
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
    mileage: '',
    knownMileage: vehicle.lastMileage,
    knownMileageAt: vehicle.lastMileageAt,
  }
}
