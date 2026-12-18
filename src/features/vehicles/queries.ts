import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { vehiclesApi } from '../../api/vehiclesApi'
import type { VehicleSearchParams } from './types'

export const vehicleKeys = {
  all: ['vehicles'] as const,
  byCustomer: (customerId: string) => ['vehicles', 'byCustomer', customerId] as const,
  detail: (id: string) => ['vehicles', 'detail', id] as const,
  rejectedServices: (id: string, page: number) => ['vehicles', 'rejectedServices', id, page] as const,
  search: (params: VehicleSearchParams) => ['vehicles', 'search', params] as const,
  filterOptions: ['vehicles', 'filterOptions'] as const,
}

export function useVehicleFilterOptionsQuery() {
  return useQuery({ queryKey: vehicleKeys.filterOptions, queryFn: vehiclesApi.getFilterOptions })
}

export function useCustomerVehiclesQuery(customerId: string | null) {
  return useQuery({
    queryKey: vehicleKeys.byCustomer(customerId ?? ''),
    queryFn: () => vehiclesApi.getByCustomer(customerId!),
    enabled: !!customerId,
  })
}

export function useVehiclesSearchQuery(params: VehicleSearchParams) {
  return useQuery({
    queryKey: vehicleKeys.search(params),
    queryFn: () => vehiclesApi.search(params),
    // Keep showing the current rows while the next page loads.
    placeholderData: keepPreviousData,
  })
}

export function useVehicleRejectedServicesQuery(id: string, page: number, pageSize: number) {
  return useQuery({
    queryKey: vehicleKeys.rejectedServices(id, page),
    queryFn: () => vehiclesApi.getRejectedServices(id, page, pageSize),
    // Keep showing the current rows while the next page loads.
    placeholderData: keepPreviousData,
  })
}

export function useVehicleQuery(id: string | undefined) {
  return useQuery({
    queryKey: vehicleKeys.detail(id ?? ''),
    queryFn: () => vehiclesApi.getById(id!),
    enabled: !!id,
  })
}
