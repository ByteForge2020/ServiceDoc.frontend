import type { QueryClient } from '@tanstack/react-query'
import { workOrderKeys } from '../workOrders/queries'
import { jobsKeys, serviceBayBookingKeys } from './keys'

/**
 * A job and a service bay booking of a work order can be linked (one save creates, changes or removes both), and the
 * work orders list shows each order's jobs and bookings: whichever is changed, all of them are reloaded.
 */
export function invalidateOrderSlotData(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: jobsKeys.all })
  queryClient.invalidateQueries({ queryKey: serviceBayBookingKeys.all })
  queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
}
