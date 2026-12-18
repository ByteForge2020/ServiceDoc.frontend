import { useMutation, useQueryClient } from '@tanstack/react-query'
import { vehiclesApi } from '../../api/vehiclesApi'
import { workOrderKeys } from '../workOrders/queries'
import { vehicleKeys } from './queries'
import type { UpdateVehicleRequest } from './types'

// Its own file: `workOrders/queries` already imports `vehicleKeys`, so this cannot live next to them without a cycle.
export function useUpdateVehicleMutation(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (request: UpdateVehicleRequest) => vehiclesApi.update(id, request),
    onSuccess: (details) => {
      queryClient.setQueryData(vehicleKeys.detail(id), details)
      // The list, the customer's pickers and the orders all show the vehicle's and the owner's fields.
      queryClient.invalidateQueries({ queryKey: vehicleKeys.all, predicate: (query) => query.queryKey[1] !== 'detail' })
      queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
    },
  })
}
