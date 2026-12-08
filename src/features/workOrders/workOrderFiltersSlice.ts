import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { DATE_PRESET_KEYS, NO_DATE_FILTER, parseDay, type DateFilter } from '../../utils/dateRange'

export type WorkOrdersView = 'list' | 'board'

/**
 * How the work orders page is set up: the "Opened" and "Closed" date filters and the view (table or board). Unlike search
 * and phase, which live in the address, they stay as they were between visits: they are kept in localStorage (see
 * `store.ts`) and come back after a reload.
 */
export interface WorkOrderFiltersState {
  opened: DateFilter
  closed: DateFilter
  view: WorkOrdersView
}

const STORAGE_KEY = 'servicedoc.workOrderDateFilters'

function toDateFilter(value: unknown): DateFilter {
  const stored = (value ?? {}) as Partial<Record<keyof DateFilter, unknown>>
  const preset = DATE_PRESET_KEYS.find((key) => key === stored.preset)

  if (preset) {
    return { preset, from: null, to: null }
  }

  return {
    preset: null,
    from: parseDay(typeof stored.from === 'string' ? stored.from : null),
    to: parseDay(typeof stored.to === 'string' ? stored.to : null),
  }
}

// Whatever was stored (an old format, a hand-edited value) falls back to "no filter" and the table.
function loadState(): WorkOrderFiltersState {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<WorkOrderFiltersState> | null

    return {
      opened: toDateFilter(stored?.opened),
      closed: toDateFilter(stored?.closed),
      view: stored?.view === 'board' ? 'board' : 'list',
    }
  } catch {
    return { opened: NO_DATE_FILTER, closed: NO_DATE_FILTER, view: 'list' }
  }
}

export function saveWorkOrderFilters(state: WorkOrderFiltersState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage is full or blocked: the filters still work, they just are not remembered.
  }
}

const workOrderFiltersSlice = createSlice({
  name: 'workOrderFilters',
  initialState: loadState,
  reducers: {
    setOpenedFilter(state, action: PayloadAction<DateFilter>) {
      state.opened = action.payload
    },
    setClosedFilter(state, action: PayloadAction<DateFilter>) {
      state.closed = action.payload
    },
    clearDateFilters(state) {
      state.opened = NO_DATE_FILTER
      state.closed = NO_DATE_FILTER
    },
    setWorkOrdersView(state, action: PayloadAction<WorkOrdersView>) {
      state.view = action.payload
    },
  },
})

export const { setOpenedFilter, setClosedFilter, clearDateFilters, setWorkOrdersView } = workOrderFiltersSlice.actions
export default workOrderFiltersSlice.reducer
