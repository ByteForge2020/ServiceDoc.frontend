import { apiClient } from './apiClient'
import type { Vehicle, VehiclePage, VehicleSearchParams } from '../features/vehicles/types'

const BASE_PATH = '/api/v1/general/vehicles'

export const vehiclesApi = {
  getByCustomer(customerId: string) {
    return apiClient.get<Vehicle[]>(BASE_PATH, { params: { customerId } }).then((res) => res.data)
  },

  search(params: VehicleSearchParams) {
    return apiClient.get<VehiclePage>(`${BASE_PATH}/search`, { params }).then((res) => res.data)
  },
}
