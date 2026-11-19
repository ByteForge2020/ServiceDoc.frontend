import { apiClient } from './apiClient'
import type {
  CreateWorkOrderRequest,
  UpdateWorkOrderRequest,
  WorkOrder,
  WorkOrderPage,
  WorkOrderSummary,
} from '../features/workOrders/types'

const BASE_PATH = '/api/v1/general/workorders'

export const workOrdersApi = {
  getPage(page: number, pageSize: number) {
    return apiClient.get<WorkOrderPage>(BASE_PATH, { params: { page, pageSize } }).then((res) => res.data)
  },

  getRecent(take = 6) {
    return apiClient.get<WorkOrderSummary[]>(`${BASE_PATH}/recent`, { params: { take } }).then((res) => res.data)
  },

  search(query: string) {
    return apiClient.get<WorkOrderSummary[]>(`${BASE_PATH}/search`, { params: { query } }).then((res) => res.data)
  },

  getById(id: string) {
    return apiClient.get<WorkOrder>(`${BASE_PATH}/${id}`).then((res) => res.data)
  },

  getPdf(id: string) {
    return apiClient.get<Blob>(`${BASE_PATH}/${id}/pdf`, { responseType: 'blob' }).then((res) => res.data)
  },

  create(request: CreateWorkOrderRequest) {
    return apiClient.post<WorkOrder>(BASE_PATH, request).then((res) => res.data)
  },

  update(id: string, request: UpdateWorkOrderRequest) {
    return apiClient.put<WorkOrder>(`${BASE_PATH}/${id}`, request).then((res) => res.data)
  },

  reopen(id: string) {
    return apiClient.post<WorkOrder>(`${BASE_PATH}/${id}/reopen`).then((res) => res.data)
  },
}
