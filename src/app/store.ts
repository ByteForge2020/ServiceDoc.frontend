import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import jobsUiReducer from '../features/jobs/jobsUiSlice'
import workOrderFiltersReducer, { saveWorkOrderFilters } from '../features/workOrders/workOrderFiltersSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobsUi: jobsUiReducer,
    workOrderFilters: workOrderFiltersReducer,
  },
})

// The list's date filters are remembered between visits; the slice's state is replaced (never changed in place), so a
// different object means a different value.
let savedFilters = store.getState().workOrderFilters
store.subscribe(() => {
  const current = store.getState().workOrderFilters

  if (current !== savedFilters) {
    savedFilters = current
    saveWorkOrderFilters(current)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
