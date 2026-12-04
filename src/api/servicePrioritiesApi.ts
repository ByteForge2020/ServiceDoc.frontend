import { apiClient } from './apiClient'
import type { ServicePriority } from '../features/settings/servicePriorities/types'

const BASE_PATH = '/api/v1/general/service-priorities'

export const servicePrioritiesApi = {
  getAll() {
    return apiClient.get<ServicePriority[]>(BASE_PATH).then((res) => res.data)
  },

  /** Replaces the shop's whole list at once. */
  replace(priorities: ServicePriority[]) {
    return apiClient.put<ServicePriority[]>(BASE_PATH, priorities).then((res) => res.data)
  },
}
