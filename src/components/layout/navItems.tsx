import type { ElementType } from 'react'
import AssignmentIcon from '@mui/icons-material/Assignment'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import SettingsIcon from '@mui/icons-material/Settings'
import ViewTimelineIcon from '@mui/icons-material/ViewTimeline'

export interface NavItem {
  /** The i18n key of the item's name: it is the label in the side menu and the title in the app bar. */
  labelKey: string
  path: string
  icon: ElementType
}

/** The side menu, in order. */
export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav.workOrders', path: '/orders', icon: AssignmentIcon },
  { labelKey: 'nav.occupancyCalendar', path: '/calendar', icon: ViewTimelineIcon },
  { labelKey: 'nav.appointments', path: '/appointments', icon: CalendarMonthIcon },
  { labelKey: 'nav.vehicles', path: '/vehicles', icon: DirectionsCarIcon },
  { labelKey: 'nav.directories', path: '/directories', icon: MenuBookIcon },
  { labelKey: 'nav.settings', path: '/settings', icon: SettingsIcon },
]

/** The menu item a page belongs to: its own (`/orders`) or the one it hangs under (`/orders/new`, `/orders/42`). */
export function findNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`))
}
