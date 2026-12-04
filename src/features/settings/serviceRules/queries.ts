import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { serviceRulesApi } from '../../../api/serviceRulesApi'
import { vehicleKeys } from '../../vehicles/queries'
import type { ServiceRulePayload } from './types'

export const serviceRuleKeys = {
  all: ['serviceRules'] as const,
}

// The server recalculates every vehicle's next service date when a rule changes, so the vehicles grid is stale too.
function invalidateRuleDependents(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: serviceRuleKeys.all })
  queryClient.invalidateQueries({ queryKey: vehicleKeys.all })
}

export function useServiceRulesQuery() {
  return useQuery({
    queryKey: serviceRuleKeys.all,
    queryFn: serviceRulesApi.getAll,
  })
}

export function useCreateServiceRuleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ServiceRulePayload) => serviceRulesApi.create(payload),
    meta: { skipErrorToast: true },
    onSuccess: () => invalidateRuleDependents(queryClient),
  })
}

export function useUpdateServiceRuleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ServiceRulePayload }) => serviceRulesApi.update(id, payload),
    meta: { skipErrorToast: true },
    onSuccess: () => invalidateRuleDependents(queryClient),
  })
}

export function useDeleteServiceRuleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => serviceRulesApi.remove(id),
    meta: { skipErrorToast: true },
    onSuccess: () => invalidateRuleDependents(queryClient),
  })
}
