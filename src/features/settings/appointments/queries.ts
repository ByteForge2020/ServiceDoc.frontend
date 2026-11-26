import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  appointmentSettingsApi,
  type AppointmentSettingsUpdate,
  type DaySchedule,
} from '../../../api/appointmentSettingsApi'

export const appointmentSettingsKey = ['appointmentSettings'] as const

export function useAppointmentSettingsQuery() {
  return useQuery({
    queryKey: appointmentSettingsKey,
    queryFn: appointmentSettingsApi.getSettings,
  })
}

export function useUpdateAppointmentSettingsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (settings: AppointmentSettingsUpdate) => appointmentSettingsApi.updateSettings(settings),
    // A refused start number is handled by the tab, not as a toast.
    meta: { skipErrorToast: true },
    onSuccess: (data) => {
      queryClient.setQueryData(appointmentSettingsKey, data)
    },
    // A refused start number (appointments with higher numbers exist): reload, so the screen knows the number to ask for.
    onError: () => queryClient.invalidateQueries({ queryKey: appointmentSettingsKey }),
  })
}

/** The shop's working hours; the calendars read them from the same settings, so they follow the change at once. */
export function useUpdateWorkScheduleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (schedule: DaySchedule[]) => appointmentSettingsApi.updateWorkSchedule(schedule),
    onSuccess: (data) => {
      queryClient.setQueryData(appointmentSettingsKey, data)
      // Employees on the location's hours follow the change.
      queryClient.invalidateQueries({ queryKey: ['employeeSchedules'] })
    },
  })
}
