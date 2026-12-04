import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { servicePrioritiesApi } from '../../../api/servicePrioritiesApi'
import { vehicleKeys } from '../../vehicles/queries'
import type { ServicePriority } from './types'

export const servicePriorityKeys = {
  all: ['servicePriorities'] as const,
}

export function useServicePrioritiesQuery() {
  return useQuery({
    queryKey: servicePriorityKeys.all,
    queryFn: servicePrioritiesApi.getAll,
  })
}

export function useReplaceServicePrioritiesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (priorities: ServicePriority[]) => servicePrioritiesApi.replace(priorities),
    meta: { skipErrorToast: true },
    onSuccess: (saved) => {
      queryClient.setQueryData(servicePriorityKeys.all, saved)
      // A vehicle stores only its date: the grid shows the new names and colours as soon as it is read again.
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all })
    },
  })
}
