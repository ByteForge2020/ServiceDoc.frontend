import { createContext } from 'react'

/**
 * The places in the app bar where a page puts its own controls (see `AppBarActions`): `start` right after the page's
 * title, `end` before the sign-out button. Null until the bar is mounted.
 */
export interface AppBarSlots {
  start: HTMLElement | null
  end: HTMLElement | null
}

export const AppBarSlotContext = createContext<AppBarSlots>({ start: null, end: null })

/** Lets a page below a section name itself in the app bar instead of the section (see `useAppBarTitle`). */
export const AppBarTitleContext = createContext<(title: string | undefined) => void>(() => {})
