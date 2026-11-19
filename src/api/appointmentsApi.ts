import { apiClient } from './apiClient'
import type {
  Appointment,
  AppointmentStatus,
  AppointmentSummary,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
} from '../features/appointments/types'

const BASE_PATH = '/api/v1/general/appointments'

export const appointmentsApi = {
  getAll(from: string, to: string) {
    return apiClient.get<Appointment[]>(BASE_PATH, { params: { from, to } }).then((res) => res.data)
  },

  getUpcoming(take: number) {
    return apiClient.get<AppointmentSummary[]>(`${BASE_PATH}/upcoming`, { params: { take } }).then((res) => res.data)
  },

  getRecent(take: number) {
    return apiClient.get<AppointmentSummary[]>(`${BASE_PATH}/recent`, { params: { take } }).then((res) => res.data)
  },

  search(query: string) {
    return apiClient.get<AppointmentSummary[]>(`${BASE_PATH}/search`, { params: { query } }).then((res) => res.data)
  },

  getById(id: string) {
    return apiClient.get<Appointment>(`${BASE_PATH}/${id}`).then((res) => res.data)
  },

  create(request: CreateAppointmentRequest) {
    return apiClient.post<Appointment>(BASE_PATH, request).then((res) => res.data)
  },

  update(id: string, request: UpdateAppointmentRequest) {
    return apiClient.put<Appointment>(`${BASE_PATH}/${id}`, request).then((res) => res.data)
  },

  changeStatus(id: string, status: AppointmentStatus) {
    return apiClient.put<Appointment>(`${BASE_PATH}/${id}/status`, { status }).then((res) => res.data)
  },

  delete(id: string) {
    return apiClient.delete<void>(`${BASE_PATH}/${id}`).then((res) => res.data)
  },

  /**
   * The work order is numbered by the shop's work order numbering, never by the appointment's number: `orderNumber` is the
   * typed number while automatic work order numbering is off, and null while it is on.
   */
  convertToWorkOrder(id: string, orderNumber: string | null) {
    return apiClient.post<Appointment>(`${BASE_PATH}/${id}/convert`, { orderNumber }).then((res) => res.data)
  },
}
