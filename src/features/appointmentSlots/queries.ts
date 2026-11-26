import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { appointmentJobsApi } from '../../api/appointmentJobsApi'
import { appointmentServiceBayBookingsApi } from '../../api/appointmentServiceBayBookingsApi'
import { appointmentKeys } from '../appointments/queries'
import { movedOccupiedUntil } from '../jobs/movedOccupiedUntil'
import type { DeleteSlotVariables } from '../jobs/types'
import { appointmentBookingKeys, appointmentJobKeys } from './keys'
import type {
  AppointmentJob,
  AppointmentServiceBayBooking,
  CreateAppointmentJobPayload,
  CreateAppointmentServiceBayBookingPayload,
  RescheduleAppointmentJobPayload,
  RescheduleAppointmentServiceBayBookingPayload,
  UpdateAppointmentJobPayload,
  UpdateAppointmentServiceBayBookingPayload,
} from './types'

// The appointments page shows each appointment's slots, and an appointment's job may be linked to its booking (one
// save creates, changes or removes both), so whichever is changed, all of them are reloaded.
function invalidateSlotData(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: appointmentJobKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentBookingKeys.all })
  queryClient.invalidateQueries({ queryKey: appointmentKeys.all })
}

const invalidateJobData = invalidateSlotData
const invalidateBookingData = invalidateSlotData

export function useAppointmentJobsQuery(from: string, to: string) {
  return useQuery({
    queryKey: appointmentJobKeys.range(from, to),
    queryFn: () => appointmentJobsApi.getAll(from, to),
    // Keeps the grid mounted while the date changes mid-drag.
    placeholderData: keepPreviousData,
  })
}

export function useAppointmentServiceBayBookingsQuery(from: string, to: string) {
  return useQuery({
    queryKey: appointmentBookingKeys.range(from, to),
    queryFn: () => appointmentServiceBayBookingsApi.getAll(from, to),
    // Keeps the grid mounted while the date changes mid-drag.
    placeholderData: keepPreviousData,
  })
}

interface RescheduleAppointmentJobVariables extends RescheduleAppointmentJobPayload {
  id: string
  assignedUserName: string
}

export function useRescheduleAppointmentJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, assignedUserId, scheduledTime, moveLinked, isOvertime }: RescheduleAppointmentJobVariables) =>
      appointmentJobsApi.reschedule(id, { assignedUserId, scheduledTime, moveLinked, isOvertime }),
    onMutate: async ({ id, assignedUserId, assignedUserName, scheduledTime, isOvertime }) => {
      await queryClient.cancelQueries({ queryKey: appointmentJobKeys.all })
      const previous = queryClient.getQueriesData<AppointmentJob[]>({ queryKey: appointmentJobKeys.all })

      queryClient.setQueriesData<AppointmentJob[]>({ queryKey: appointmentJobKeys.all }, (jobs) =>
        jobs?.map((job) => (job.id === id ? { ...job, assignedUserId, assignedUserName, scheduledTime, ...(isOvertime !== undefined && { isOvertime }) } : job)),
      )

      return { previous }
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
    onSettled: () => invalidateJobData(queryClient),
  })
}

interface RescheduleAppointmentBookingVariables extends RescheduleAppointmentServiceBayBookingPayload {
  id: string
  serviceBayName: string
}

export function useRescheduleAppointmentServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, serviceBayId, scheduledTime, moveLinked }: RescheduleAppointmentBookingVariables) =>
      appointmentServiceBayBookingsApi.reschedule(id, { serviceBayId, scheduledTime, moveLinked }),
    onMutate: async ({ id, serviceBayId, serviceBayName, scheduledTime }) => {
      await queryClient.cancelQueries({ queryKey: appointmentBookingKeys.all })
      const previous = queryClient.getQueriesData<AppointmentServiceBayBooking[]>({
        queryKey: appointmentBookingKeys.all,
      })

      queryClient.setQueriesData<AppointmentServiceBayBooking[]>({ queryKey: appointmentBookingKeys.all }, (bookings) =>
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

export function useCreateAppointmentJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAppointmentJobPayload) => appointmentJobsApi.create(payload),
    onSuccess: () => invalidateJobData(queryClient),
  })
}

export function useUpdateAppointmentJobMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateAppointmentJobPayload) => appointmentJobsApi.update(id, payload),
    onSuccess: () => invalidateJobData(queryClient),
  })
}

export function useDeleteAppointmentJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, withLinked }: DeleteSlotVariables) => appointmentJobsApi.delete(id, withLinked),
    onSuccess: () => invalidateJobData(queryClient),
  })
}

export function useCreateAppointmentServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateAppointmentServiceBayBookingPayload) => appointmentServiceBayBookingsApi.create(payload),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}

export function useUpdateAppointmentServiceBayBookingMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateAppointmentServiceBayBookingPayload) =>
      appointmentServiceBayBookingsApi.update(id, payload),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}

export function useDeleteAppointmentServiceBayBookingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, withLinked }: DeleteSlotVariables) => appointmentServiceBayBookingsApi.delete(id, withLinked),
    onSuccess: () => invalidateBookingData(queryClient),
  })
}
