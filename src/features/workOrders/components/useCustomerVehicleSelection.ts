import { useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { vehiclesApi } from '../../../api/vehiclesApi'
import { vehicleKeys } from '../../vehicles/queries'
import { customerToFormState, EMPTY_CUSTOMER, EMPTY_VEHICLE } from '../workOrderForm'
import type { Customer } from '../../customers/types'
import type { CustomerFormState } from './CustomerInformationCard'
import type { VehicleFormState } from './VehicleInformationCard'
import { vehicleToFormState } from './vehicleFormState'

/**
 * What a form with a customer card and a vehicle card does when one of them is picked or replaced.
 * - `selectLatestVehicle`: after a customer is picked from the search, fills in their latest added vehicle (the server lists
 *   them newest first). A customer without vehicles leaves the vehicle fields as they are, so a new car can still be typed in.
 * - `selectVehicleOwner`: a vehicle picked from the shop's whole list brings its owner into the customer card (an empty card for
 *   a vehicle with none). The same owner as the form already has is left alone, so what was typed into their fields is kept.
 * - `replaceCustomer`: "Replace" on the customer wipes the customer and the vehicle, as if both were being created.
 * - `replaceVehicle`: "Replace" on the vehicle wipes only the vehicle (and its id); the customer stays, so the car typed next is
 *   a new one for them.
 */
export function useCustomerVehicleSelection(
  customer: CustomerFormState,
  onCustomerChange: (value: CustomerFormState) => void,
  onVehicleChange: (value: VehicleFormState) => void,
) {
  const queryClient = useQueryClient()
  const latestCustomerId = useRef<string | null>(null)

  async function selectLatestVehicle(customerId: string) {
    latestCustomerId.current = customerId

    try {
      const vehicles = await queryClient.fetchQuery({
        queryKey: vehicleKeys.byCustomer(customerId),
        queryFn: () => vehiclesApi.getByCustomer(customerId),
        staleTime: 0,
      })

      // The user may have picked or replaced the customer while this one was loading.
      if (latestCustomerId.current !== customerId || vehicles.length === 0) {
        return
      }

      onVehicleChange(vehicleToFormState(vehicles[0]))
    } catch {
      // A convenience only: on failure the vehicle is simply picked by hand.
    }
  }

  function selectVehicleOwner(owner: Customer | null) {
    // The owner wins over a customer picked a moment ago, so that one's latest vehicle must not land on top of this pick.
    latestCustomerId.current = null

    if (owner && owner.id === customer.customerId) {
      return
    }

    onCustomerChange(customerToFormState(owner))
  }

  function replaceCustomer() {
    latestCustomerId.current = null
    onCustomerChange(EMPTY_CUSTOMER)
    onVehicleChange(EMPTY_VEHICLE)
  }

  function replaceVehicle() {
    // A late answer for the customer must not bring the old car back.
    latestCustomerId.current = null
    onVehicleChange(EMPTY_VEHICLE)
  }

  return { selectLatestVehicle, selectVehicleOwner, replaceCustomer, replaceVehicle }
}
