import { apiClient } from './apiClient'
import type { CreateJobPayload, Job, RescheduleJobPayload, UpdateJobPayload } from '../features/jobs/types'

const BASE_PATH = '/api/v1/general/jobs'

export const jobsApi = {
  getAll(from: string, to: string) {
    return apiClient.get<Job[]>(BASE_PATH, { params: { from, to } }).then((res) => res.data)
  },

  create(payload: CreateJobPayload) {
    return apiClient.post<Job>(BASE_PATH, payload).then((res) => res.data)
  },

  update(id: string, payload: UpdateJobPayload) {
    return apiClient.put<Job>(`${BASE_PATH}/${id}`, payload).then((res) => res.data)
  },

  reschedule(id: string, payload: RescheduleJobPayload) {
    return apiClient.patch<Job>(`${BASE_PATH}/${id}/schedule`, payload).then((res) => res.data)
  },

  /** `withLinked` takes the whole slot (the bay booking and the employees' jobs tied together) with it. */
  delete(id: string, withLinked = false) {
    return apiClient
      .delete<void>(`${BASE_PATH}/${id}`, { params: withLinked ? { withLinked: true } : undefined })
      .then((res) => res.data)
  },
}
