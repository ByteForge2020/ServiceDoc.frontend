export interface VehicleFilters {
  priority: string | undefined
  brandIds: string[]
  modelIds: string[]
}

export const NO_VEHICLE_FILTERS: VehicleFilters = { priority: undefined, brandIds: [], modelIds: [] }

export function hasActiveVehicleFilters(filters: VehicleFilters) {
  return filters.priority !== undefined || filters.brandIds.length > 0 || filters.modelIds.length > 0
}
