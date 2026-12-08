import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useDebouncedValue } from './components/useDebouncedValue'
import {
  EMPTY_URL_FILTERS,
  urlFiltersFromParams,
  urlFiltersToParams,
  type UrlFilters,
  type WorkOrderFilters,
} from './workOrderFilters'
import {
  clearDateFilters,
  setClosedFilter,
  setOpenedFilter,
  setWorkOrdersView,
  type WorkOrdersView,
} from './workOrderFiltersSlice'

/**
 * The page's filters, shared by the table and the board. Search and phase are kept in the address; the "Opened" and
 * "Closed" dates and the chosen view in the store, which remembers them for good. The search box is typed into at once but reaches the address (and so the server) after a
 * short pause; clearing it applies at once.
 */
export function useWorkOrderFilters() {
  const dispatch = useAppDispatch()
  const [params, setParams] = useSearchParams()
  const urlFilters = useMemo(() => urlFiltersFromParams(params), [params])
  const { opened, closed } = useAppSelector((state) => state.workOrderFilters)
  const filters = useMemo<WorkOrderFilters>(() => ({ ...urlFilters, opened, closed }), [urlFilters, opened, closed])
  const [searchText, setSearchText] = useState(urlFilters.search)

  // `replace`: a filter is a view of the page, not a place to go back to, so it adds no history entries.
  const updateUrlFilters = useCallback(
    (patch: Partial<UrlFilters>) => {
      setParams((current) => urlFiltersToParams({ ...urlFiltersFromParams(current), ...patch }, current), { replace: true })
    },
    [setParams],
  )

  const update = useCallback(
    (patch: Partial<WorkOrderFilters>) => {
      const { opened: nextOpened, closed: nextClosed, ...urlPatch } = patch

      if (Object.keys(urlPatch).length > 0) {
        updateUrlFilters(urlPatch)
      }

      if (nextOpened) {
        dispatch(setOpenedFilter(nextOpened))
      }

      if (nextClosed) {
        dispatch(setClosedFilter(nextClosed))
      }
    },
    [dispatch, updateUrlFilters],
  )

  const trimmed = searchText.trim()
  const debounced = useDebouncedValue(trimmed)
  const committed = trimmed === '' ? '' : debounced

  useEffect(() => {
    if (committed !== urlFilters.search) {
      updateUrlFilters({ search: committed })
    }
  }, [committed, urlFilters.search, updateUrlFilters])

  const clearAll = useCallback(() => {
    setSearchText('')
    updateUrlFilters(EMPTY_URL_FILTERS)
    dispatch(clearDateFilters())
  }, [dispatch, updateUrlFilters])

  const view = useAppSelector((state) => state.workOrderFilters.view)
  const setView = useCallback((next: WorkOrdersView) => dispatch(setWorkOrdersView(next)), [dispatch])

  return { filters, searchText, setSearchText, update, clearAll, view, setView }
}
