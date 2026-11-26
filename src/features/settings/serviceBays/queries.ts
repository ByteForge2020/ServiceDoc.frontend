import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { serviceBaysApi } from '../../../api/serviceBaysApi'
import { appointmentKeys } from '../../appointments/queries'
import { appointmentBookingKeys, appointmentJobKeys } from '../../appointmentSlots/keys'
import { jobsKeys, serviceBayBookingKeys } from '../../jobs/keys'
import { workOrderKeys } from '../../workOrders/queries'

export const serviceBayKeys = {
  all: ['serviceBays'] as const,
}

// Bookings and the work orders list show a bay's name, a deleted bay disappears from the calendar grid, and deleting one
// releases its future bookings, which the jobs booked together with them (and the appointments' pages) show.
function invalidateBayDependents(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: serviceBayKeys.all })
  queryClient.invalidateQueries({ queryKey: serviceBayBookingKeys.all })
  queryClient.invalidateQueries({ queryKey: jobsKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentBookingKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentJobKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
  queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
}

export function useServiceBaysQuery() {
  return useQuery({
    queryKey: serviceBayKeys.all,
    queryFn: serviceBaysApi.getAll,
  })
}

export function useCreateServiceBayMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => serviceBaysApi.create(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: serviceBayKeys.all }),
  })
}

export function useRenameServiceBayMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => serviceBaysApi.rename(id, name),
    onSuccess: () => invalidateBayDependents(queryClient),
  })
}

export function useDeleteServiceBayMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => serviceBaysApi.remove(id),
    onSuccess: () => invalidateBayDependents(queryClient),
  })
}
