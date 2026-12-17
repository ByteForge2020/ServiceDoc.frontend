import { apiClient } from './apiClient'
import type { Vehicle, VehicleFilterOptions, VehiclePage, VehicleSearchParams } from '../features/vehicles/types'

const BASE_PATH = '/api/v1/general/vehicles'

export const vehiclesApi = {
  getByCustomer(customerId: string) {
    return apiClient.get<Vehicle[]>(BASE_PATH, { params: { customerId } }).then((res) => res.data)
  },

  search(params: VehicleSearchParams) {
    return apiClient
      .get<VehiclePage>(`${BASE_PATH}/search`, {
        params,
        // The server reads a list as repeated names (brandIds=a&brandIds=b), not axios's brandIds[]=a.
        paramsSerializer: { indexes: null },
      })
      .then((res) => res.data)
  },

  getFilterOptions() {
    return apiClient.get<VehicleFilterOptions>(`${BASE_PATH}/filter-options`).then((res) => res.data)
  },
}
