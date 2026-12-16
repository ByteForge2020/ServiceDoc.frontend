import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { workOrdersApi } from '../../api/workOrdersApi'
import { shopSettingsKey } from '../../app/shop/queries'
import { vehicleKeys } from '../vehicles/queries'
import { moveOrderInBoard } from './boardCache'
import type { UpdateWorkOrderRequest, WorkOrderBoard, WorkOrderListFilters } from './types'

export const workOrderKeys = {
  all: ['workOrders'] as const,
  page: (page: number, pageSize: number, filters: WorkOrderListFilters) =>
    ['workOrders', 'page', page, pageSize, filters] as const,
  boards: ['workOrders', 'board'] as const,
  board: (filters: WorkOrderListFilters) => ['workOrders', 'board', filters] as const,
  detail: (id: string) => ['workOrders', id] as const,
  // Under `all`, so every save, move, close and reopen refreshes an open log too.
  activity: (id: string, page: number, pageSize: number) => ['workOrders', id, 'activity', page, pageSize] as const,
  shareLink: (id: string) => ['workOrders', id, 'shareLink'] as const,
  recent: (take: number) => ['workOrders', 'recent', take] as const,
  search: (query: string) => ['workOrders', 'search', query] as const,
}

export function useWorkOrdersPageQuery(page: number, pageSize: number, filters: WorkOrderListFilters, enabled = true) {
  return useQuery({
    queryKey: workOrderKeys.page(page, pageSize, filters),
    queryFn: () => workOrdersApi.getPage(page, pageSize, filters),
    enabled,
    // Keep showing the current rows while the next page (or the filtered list) loads.
    placeholderData: keepPreviousData,
  })
}

/** The shop floor keeps the board open all day, so it also refreshes itself to show what colleagues moved. */
const BOARD_REFRESH_MS = 30_000

export function useWorkOrdersBoardQuery(filters: WorkOrderListFilters, enabled = true) {
  return useQuery({
    queryKey: workOrderKeys.board(filters),
    queryFn: () => workOrdersApi.getBoard(filters),
    enabled,
    placeholderData: keepPreviousData,
    refetchInterval: BOARD_REFRESH_MS,
  })
}

export function useWorkOrderQuery(id: string | undefined) {
  return useQuery({
    queryKey: workOrderKeys.detail(id ?? ''),
    queryFn: () => workOrdersApi.getById(id!),
    enabled: !!id,
  })
}

export function useWorkOrderActivityQuery(id: string, page: number, pageSize: number) {
  return useQuery({
    queryKey: workOrderKeys.activity(id, page, pageSize),
    queryFn: () => workOrdersApi.getActivity(id, page, pageSize),
    // Keep showing the current entries while the next page loads.
    placeholderData: keepPreviousData,
  })
}

export function useCreateWorkOrderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: workOrdersApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
      // The shop's next order number moved on.
      queryClient.invalidateQueries({ queryKey: shopSettingsKey })
      // A visit moves the vehicle's last and next service dates.
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useRecentWorkOrdersQuery(take = 6) {
  return useQuery({
    queryKey: workOrderKeys.recent(take),
    queryFn: () => workOrdersApi.getRecent(take),
    staleTime: 30_000,
  })
}

export function useWorkOrdersSearchQuery(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: workOrderKeys.search(trimmed),
    queryFn: () => workOrdersApi.search(trimmed),
    enabled: trimmed.length >= 1,
    staleTime: 10_000,
  })
}

export function useUpdateWorkOrderMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: UpdateWorkOrderRequest) => workOrdersApi.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
      queryClient.invalidateQueries({ queryKey: workOrderKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}

export function useReopenWorkOrderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => workOrdersApi.reopen(id),
    onSuccess: (workOrder) => {
      // The response is the reopened order, so the form can start from it without waiting for a refetch.
      queryClient.setQueryData(workOrderKeys.detail(workOrder.id), workOrder)
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
    },
  })
}

/**
 * Moves an order to another phase. The board shows the card in its new column at once; if the server refuses (the order
 * was closed or the phase deleted meanwhile) the board goes back to what it was.
 */
export function useChangeWorkOrderPhaseMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, phaseId }: { id: string; phaseId: string }) => workOrdersApi.changePhase(id, phaseId),
    onMutate: ({ id, phaseId }) => {
      // Not awaited: the card must be in its new column in the same frame the drag overlay disappears.
      void queryClient.cancelQueries({ queryKey: workOrderKeys.boards })

      const snapshots = queryClient.getQueriesData<WorkOrderBoard>({ queryKey: workOrderKeys.boards })
      const now = new Date().toISOString()

      queryClient.setQueriesData<WorkOrderBoard>({ queryKey: workOrderKeys.boards }, (board) =>
        board ? moveOrderInBoard(board, id, phaseId, now) : board,
      )

      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      context?.snapshots.forEach(([key, board]) => queryClient.setQueryData(key, board))
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
    },
  })
}

export function useDownloadWorkOrderPdfMutation(id: string) {
  return useMutation({
    mutationFn: () => workOrdersApi.getPdf(id),
  })
}

export function useWorkOrderShareLinkQuery(id: string) {
  return useQuery({
    queryKey: workOrderKeys.shareLink(id),
    queryFn: () => workOrdersApi.getShareLink(id),
    // The view count changes in another tab (the customer's page), so coming back to this one refreshes it; the app default is off.
    refetchOnWindowFocus: true,
  })
}

/** Both change the link and write the order's log, so the open log is refreshed with the link. */
export function useCreateShareLinkMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (replace: boolean) => workOrdersApi.createShareLink(id, replace),
    onSuccess: (link) => {
      queryClient.setQueryData(workOrderKeys.shareLink(id), link)
      queryClient.invalidateQueries({ queryKey: workOrderKeys.detail(id) })
    },
  })
}

export function useRevokeShareLinkMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => workOrdersApi.revokeShareLink(id),
    onSuccess: () => {
      queryClient.setQueryData(workOrderKeys.shareLink(id), null)
      queryClient.invalidateQueries({ queryKey: workOrderKeys.detail(id) })
    },
  })
}
