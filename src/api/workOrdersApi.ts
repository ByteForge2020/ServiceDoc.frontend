import { apiClient } from './apiClient'
import type {
  CreateWorkOrderRequest,
  UpdateWorkOrderRequest,
  WorkOrder,
  WorkOrderActivityPage,
  WorkOrderBoard,
  WorkOrderListFilters,
  WorkOrderPage,
  WorkOrderShareLink,
  WorkOrderSummary,
} from '../features/workOrders/types'

const BASE_PATH = '/api/v1/general/workorders'

export const workOrdersApi = {
  getPage(page: number, pageSize: number, filters: WorkOrderListFilters = {}) {
    return apiClient
      .get<WorkOrderPage>(BASE_PATH, {
        params: { page, pageSize, ...filters },
        // The server reads a list as repeated names (phaseIds=a&phaseIds=b), not axios's phaseIds[]=a.
        paramsSerializer: { indexes: null },
      })
      .then((res) => res.data)
  },

  getBoard(filters: WorkOrderListFilters = {}) {
    return apiClient
      .get<WorkOrderBoard>(`${BASE_PATH}/board`, { params: filters, paramsSerializer: { indexes: null } })
      .then((res) => res.data)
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

  getActivity(id: string, page: number, pageSize: number) {
    return apiClient
      .get<WorkOrderActivityPage>(`${BASE_PATH}/${id}/activity`, { params: { page, pageSize } })
      .then((res) => res.data)
  },

  /** The order's working link, or null when it has none (the server answers 204). */
  getShareLink(id: string) {
    return apiClient.get<WorkOrderShareLink | ''>(`${BASE_PATH}/${id}/share-link`).then((res) => res.data || null)
  },

  /** Returns the working link, making one when there is none; `replace` revokes it and makes a new one. */
  createShareLink(id: string, replace = false) {
    return apiClient.post<WorkOrderShareLink>(`${BASE_PATH}/${id}/share-link`, null, { params: { replace } }).then((res) => res.data)
  },

  revokeShareLink(id: string) {
    return apiClient.delete(`${BASE_PATH}/${id}/share-link`).then(() => undefined)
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

  /** Moves the order to another phase and nothing else; moving it to "Closed Order" closes it. */
  changePhase(id: string, phaseId: string) {
    return apiClient.put<WorkOrder>(`${BASE_PATH}/${id}/phase`, { phaseId }).then((res) => res.data)
  },

  reopen(id: string) {
    return apiClient.post<WorkOrder>(`${BASE_PATH}/${id}/reopen`).then((res) => res.data)
  },
}
