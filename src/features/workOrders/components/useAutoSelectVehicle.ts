import { useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { vehiclesApi } from '../../../api/vehiclesApi'
import { vehicleKeys } from '../../vehicles/queries'
import type { VehicleFormState } from './VehicleInformationCard'
import { vehicleToFormState } from './vehicleFormState'

/**
 * After a customer is picked from the search, fills in their latest added vehicle (the server lists them newest first).
 * A customer without vehicles leaves the vehicle fields as they are, so a new car can still be typed in.
 */
export function useAutoSelectVehicle(onVehicleChange: (value: VehicleFormState) => void, visitMileage?: boolean) {
  const queryClient = useQueryClient()
  const latestCustomerId = useRef<string | null>(null)

  return async function selectLatestVehicle(customerId: string) {
    latestCustomerId.current = customerId

    try {
      const vehicles = await queryClient.fetchQuery({
        queryKey: vehicleKeys.byCustomer(customerId),
        queryFn: () => vehiclesApi.getByCustomer(customerId),
        staleTime: 0,
      })

      // The user may have picked another customer while this one was loading.
      if (latestCustomerId.current !== customerId || vehicles.length === 0) {
        return
      }

      onVehicleChange(vehicleToFormState(vehicles[0], visitMileage))
    } catch {
      // A convenience only: on failure the vehicle is simply picked by hand.
    }
  }
}
