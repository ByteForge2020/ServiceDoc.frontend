import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employeeSchedulesApi, type EmployeeScheduleInput } from '../../../api/employeeSchedulesApi'

export const employeeScheduleKeys = {
  all: ['employeeSchedules'] as const,
  detail: (userId: string) => ['employeeSchedules', userId] as const,
}

/** Every employee's working hours: the technicians calendar draws each row's open and closed time from them. */
export function useEmployeeSchedulesQuery() {
  return useQuery({
    queryKey: employeeScheduleKeys.all,
    queryFn: employeeSchedulesApi.getAll,
  })
}

export function useEmployeeScheduleQuery(userId: string | undefined) {
  return useQuery({
    queryKey: employeeScheduleKeys.detail(userId ?? ''),
    queryFn: () => employeeSchedulesApi.get(userId!),
    enabled: !!userId,
  })
}

export function useUpdateEmployeeScheduleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: EmployeeScheduleInput }) =>
      employeeSchedulesApi.update(userId, input),
    // The pages show their own message (and a new employee is asked again while the service does not know them yet).
    meta: { skipErrorToast: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeScheduleKeys.all }),
  })
}
