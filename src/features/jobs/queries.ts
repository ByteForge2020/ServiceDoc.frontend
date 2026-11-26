import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { jobsApi } from '../../api/jobsApi'
import { invalidateOrderSlotData } from './invalidateSlotData'
import { jobsKeys } from './keys'
import type { CreateJobPayload, DeleteSlotVariables, Job, RescheduleJobPayload, UpdateJobPayload } from './types'

// The work orders list shows each order's jobs and bookings, and a job may be linked to a booking: see `invalidateOrderSlotData`.
const invalidateJobData = invalidateOrderSlotData

export function useJobsQuery(from: string, to: string) {
  return useQuery({
    queryKey: jobsKeys.range(from, to),
    queryFn: () => jobsApi.getAll(from, to),
    // Keeps the grid mounted while the date changes mid-drag.
    placeholderData: keepPreviousData,
  })
}

interface RescheduleJobVariables extends RescheduleJobPayload {
  id: string
  assignedUserName: string
}

export function useRescheduleJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, assignedUserId, scheduledTime, moveLinked, isOvertime }: RescheduleJobVariables) =>
      jobsApi.reschedule(id, { assignedUserId, scheduledTime, moveLinked, isOvertime }),
    onMutate: async ({ id, assignedUserId, assignedUserName, scheduledTime, isOvertime }) => {
      await queryClient.cancelQueries({ queryKey: jobsKeys.all })
      const previous = queryClient.getQueriesData<Job[]>({ queryKey: jobsKeys.all })

      queryClient.setQueriesData<Job[]>({ queryKey: jobsKeys.all }, (jobs) =>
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

export function useCreateJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateJobPayload) => jobsApi.create(payload),
    onSuccess: () => invalidateJobData(queryClient),
  })
}

export function useUpdateJobMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateJobPayload) => jobsApi.update(id, payload),
    onSuccess: () => invalidateJobData(queryClient),
  })
}

export function useDeleteJobMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, withLinked }: DeleteSlotVariables) => jobsApi.delete(id, withLinked),
    onSuccess: () => invalidateJobData(queryClient),
  })
}
