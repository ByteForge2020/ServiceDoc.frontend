import { apiClient } from './apiClient'
import type { ServiceRule, ServiceRulePayload } from '../features/settings/serviceRules/types'

const BASE_PATH = '/api/v1/general/service-rules'

export const serviceRulesApi = {
  getAll() {
    return apiClient.get<ServiceRule[]>(BASE_PATH).then((res) => res.data)
  },

  create(payload: ServiceRulePayload) {
    return apiClient.post<ServiceRule>(BASE_PATH, payload).then((res) => res.data)
  },

  update(id: string, payload: ServiceRulePayload) {
    return apiClient.put<ServiceRule>(`${BASE_PATH}/${id}`, payload).then((res) => res.data)
  },

  remove(id: string) {
    return apiClient.delete(`${BASE_PATH}/${id}`).then(() => undefined)
  },
}
