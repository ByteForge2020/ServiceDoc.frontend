import { useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AppBarSlotContext, type AppBarSlots } from './appBarSlot'

interface AppBarActionsProps {
  /** `start`: next to the title (where you are: a period to move through). `end`: at the right (how you look: a view switch). */
  placement?: keyof AppBarSlots
  children: ReactNode
}

/**
 * Renders its children in the app bar while the page is shown. For controls that belong to the whole page rather than to
 * its content (a view switch, the date of a calendar), so they stay put as the content below changes.
 */
export function AppBarActions({ placement = 'end', children }: AppBarActionsProps) {
  const slot = useContext(AppBarSlotContext)[placement]

  return slot ? createPortal(children, slot) : null
}
