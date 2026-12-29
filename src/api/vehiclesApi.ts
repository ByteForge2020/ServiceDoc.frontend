import { apiClient } from './apiClient'
import type {
  RejectedServicePage,
  UpdateVehicleRequest,
  Vehicle,
  VehicleDetails,
  VehicleFilterOptions,
  VehiclePage,
  VehicleSearchParams,
} from '../features/vehicles/types'

const BASE_PATH = '/api/v1/general/vehicles'

export const vehiclesApi = {
  getByCustomer(customerId: string) {
    return apiClient.get<Vehicle[]>(BASE_PATH, { params: { customerId } }).then((res) => res.data)
  },

  lookup(query: string) {
    return apiClient.get<VehicleDetails[]>(`${BASE_PATH}/lookup`, { params: { query } }).then((res) => res.data)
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

  getById(id: string) {
    return apiClient.get<VehicleDetails>(`${BASE_PATH}/${id}`).then((res) => res.data)
  },

  getRejectedServices(id: string, page: number, pageSize: number) {
    return apiClient
      .get<RejectedServicePage>(`${BASE_PATH}/${id}/rejected-services`, { params: { page, pageSize } })
      .then((res) => res.data)
  },

  update(id: string, request: UpdateVehicleRequest) {
    return apiClient.put<VehicleDetails>(`${BASE_PATH}/${id}`, request).then((res) => res.data)
  },

  getFilterOptions() {
    return apiClient.get<VehicleFilterOptions>(`${BASE_PATH}/filter-options`).then((res) => res.data)
  },
}
