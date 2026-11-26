import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { serviceBayBookingsApi } from '../../api/serviceBayBookingsApi'
import { invalidateOrderSlotData } from '../jobs/invalidateSlotData'
import { serviceBayBookingKeys } from '../jobs/keys'
import { movedOccupiedUntil } from '../jobs/movedOccupiedUntil'
import type { DeleteSlotVariables } from '../jobs/types'
import type {
  CreateServiceBayBookingPayload,
  RescheduleServiceBayBookingPayload,
  ServiceBayBooking,
  UpdateServiceBayBookingPayload,
} from './types'

// The work orders list shows each order's jobs and bookings, and a booking may be linked to jobs: see `invalidateOrderSlotData`.
const invalidateBookingData = invalidateOrderSlotData

export function useServiceBayBookingsQuery(from: string, to: string) {
  return useQuery({
    queryKey: serviceBayBookingKeys.range(from, to),
    queryFn: () => serviceBayBookingsApi.getAll(from, to),
    // Keeps the grid mounted while the date changes mid-drag.
    placeholderData: keepPreviousData,
  })
}

interface RescheduleServiceBayBookingVariables extends RescheduleServiceBayBookingPayload {
  id: string
  serviceBayName: string
}

export function useRescheduleServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, serviceBayId, scheduledTime, moveLinked }: RescheduleServiceBayBookingVariables) =>
      serviceBayBookingsApi.reschedule(id, { serviceBayId, scheduledTime, moveLinked }),
    onMutate: async ({ id, serviceBayId, serviceBayName, scheduledTime }) => {
      await queryClient.cancelQueries({ queryKey: serviceBayBookingKeys.all })
      const previous = queryClient.getQueriesData<ServiceBayBooking[]>({ queryKey: serviceBayBookingKeys.all })

      queryClient.setQueriesData<ServiceBayBooking[]>({ queryKey: serviceBayBookingKeys.all }, (bookings) =>
        bookings?.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                serviceBayId,
                serviceBayName,
                scheduledTime,
                occupiedUntil: movedOccupiedUntil(booking.occupiedUntil, booking.scheduledTime, scheduledTime),
              }
            : booking,
        ),
      )

      return { previous }
    },
    // A rejected move (e.g. the bay is busy) puts the card back where it was.
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
    onSettled: () => invalidateBookingData(queryClient),
  })
}

export function useCreateServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateServiceBayBookingPayload) => serviceBayBookingsApi.create(payload),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}

export function useUpdateServiceBayBookingMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateServiceBayBookingPayload) => serviceBayBookingsApi.update(id, payload),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}

export function useDeleteServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, withLinked }: DeleteSlotVariables) => serviceBayBookingsApi.delete(id, withLinked),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}
