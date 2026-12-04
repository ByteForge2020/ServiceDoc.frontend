import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { workOrdersApi } from '../../api/workOrdersApi'
import { shopSettingsKey } from '../../app/shop/queries'
import { vehicleKeys } from '../vehicles/queries'
import type { UpdateWorkOrderRequest } from './types'

export const workOrderKeys = {
  all: ['workOrders'] as const,
  page: (page: number, pageSize: number) => ['workOrders', 'page', page, pageSize] as const,
  detail: (id: string) => ['workOrders', id] as const,
  recent: (take: number) => ['workOrders', 'recent', take] as const,
  search: (query: string) => ['workOrders', 'search', query] as const,
}

export function useWorkOrdersPageQuery(page: number, pageSize: number) {
  return useQuery({
    queryKey: workOrderKeys.page(page, pageSize),
    queryFn: () => workOrdersApi.getPage(page, pageSize),
    // Keep showing the current rows while the next page loads.
    placeholderData: keepPreviousData,
  })
}

export function useWorkOrderQuery(id: string | undefined) {
  return useQuery({
    queryKey: workOrderKeys.detail(id ?? ''),
    queryFn: () => workOrdersApi.getById(id!),
    enabled: !!id,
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

export function useReopenWorkOrderMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => workOrdersApi.reopen(id),
    onSuccess: (workOrder) => {
      // The response is the reopened order, so the form can start from it without waiting for a refetch.
      queryClient.setQueryData(workOrderKeys.detail(id), workOrder)
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
    },
  })
}

export function useDownloadWorkOrderPdfMutation(id: string) {
  return useMutation({
    mutationFn: () => workOrdersApi.getPdf(id),
  })
}
