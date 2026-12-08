import {
  NO_DATE_FILTER,
  dateRangeToUtcBounds,
  isDateFilterSet,
  resolveDateFilter,
  type DateFilter,
} from '../../utils/dateRange'
import type { WorkOrderListFilters } from './types'

/** The filters that live in the address, so a filtered list can be bookmarked or sent to a colleague. */
export interface UrlFilters {
  search: string
  phaseIds: string[]
}

/** The address' filters plus the date filters, which are remembered for good in the store instead. */
export interface WorkOrderFilters extends UrlFilters {
  opened: DateFilter
  closed: DateFilter
}

export const EMPTY_URL_FILTERS: UrlFilters = { search: '', phaseIds: [] }

export const EMPTY_WORK_ORDER_FILTERS: WorkOrderFilters = {
  ...EMPTY_URL_FILTERS,
  opened: NO_DATE_FILTER,
  closed: NO_DATE_FILTER,
}

const PARAM = { search: 'q', phase: 'phase' } as const

export function urlFiltersFromParams(params: URLSearchParams): UrlFilters {
  return {
    search: params.get(PARAM.search)?.trim() ?? '',
    phaseIds: params.getAll(PARAM.phase),
  }
}

/** The address' own parameters with the filter ones replaced, so anything else in it is kept. */
export function urlFiltersToParams(filters: UrlFilters, base: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(base)

  for (const name of Object.values(PARAM)) {
    next.delete(name)
  }

  if (filters.search) {
    next.set(PARAM.search, filters.search)
  }

  filters.phaseIds.forEach((id) => next.append(PARAM.phase, id))

  return next
}

export function hasActiveFilters(filters: WorkOrderFilters): boolean {
  return (
    filters.search !== '' ||
    filters.phaseIds.length > 0 ||
    isDateFilterSet(filters.opened) ||
    isDateFilterSet(filters.closed)
  )
}

export function toListFilters(filters: WorkOrderFilters, zone: string): WorkOrderListFilters {
  const opened = dateRangeToUtcBounds(resolveDateFilter(filters.opened, zone), zone)
  const closed = dateRangeToUtcBounds(resolveDateFilter(filters.closed, zone), zone)

  return {
    search: filters.search || undefined,
    phaseIds: filters.phaseIds.length > 0 ? filters.phaseIds : undefined,
    openedFrom: opened.from,
    openedTo: opened.to,
    closedFrom: closed.from,
    closedTo: closed.to,
  }
}
