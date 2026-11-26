import { createContext, useContext } from 'react'

/** Moves the calendar to a date ("yyyy-MM-dd"): what clicking the arrow of an entry that goes on past the edge does. */
export const EntryNavigationContext = createContext<((dateIso: string) => void) | null>(null)

/** The calendar's way to jump to a date; null where the date can't be changed from the entries. */
export function useEntryNavigation(): ((dateIso: string) => void) | null {
  return useContext(EntryNavigationContext)
}
