import { alpha, lighten, type Theme } from '@mui/material/styles'
import type { CalendarEntryKind } from './types'

/** The palette an entry kind is drawn in: work orders' in the brand blue, appointments' in violet. */
export function paletteOfKind(kind: CalendarEntryKind): 'primary' | 'appointment' {
  return kind === 'appointment' ? 'appointment' : 'primary'
}

/** The tint of an entry's face. */
export function entryTint(theme: Theme, kind: CalendarEntryKind): string {
  return lighten(theme.palette[paletteOfKind(kind)].main, kind === 'appointment' ? 0.88 : 0.84)
}

/**
 * The paler tint of the body of a tall week card, below its header: a long job is not a solid slab of colour that hides
 * the grid, and still reads as one piece with the header that carries the full tint.
 */
export function entryBodyTint(theme: Theme, kind: CalendarEntryKind): string {
  return lighten(theme.palette[paletteOfKind(kind)].main, kind === 'appointment' ? 0.95 : 0.93)
}

/**
 * The face every calendar entry shares (cards of the day and the week views, the legend swatches, the drag copy): a
 * solid light tint (so the grid lines don't show through), a soft border and a solid accent bar on the left.
 * Appointments' entries keep a dashed border besides their violet: they are only planned.
 */
export function entryFaceSx(theme: Theme, kind: CalendarEntryKind, { dragging = false } = {}) {
  const isAppointment = kind === 'appointment'
  const { main } = theme.palette[paletteOfKind(kind)]

  return {
    backgroundColor: dragging ? lighten(main, 0.7) : entryTint(theme, kind),
    borderWidth: 1,
    borderStyle: isAppointment ? 'dashed' : 'solid',
    borderColor: dragging ? main : lighten(main, 0.5),
    borderLeftWidth: 4,
    borderLeftStyle: 'solid',
    borderLeftColor: main,
  } as const
}

/** The quieter text on an entry: dark enough to stay readable (4.5:1) on its light tint. */
export function entrySecondaryColor(theme: Theme): string {
  return alpha(theme.palette.text.primary, 0.72)
}

/** The shading of the time the shop is closed, shared by the occupancy calendar and the appointments grid: a slate tint deep enough to read against both the white working hours and the page behind the grid (a fainter one merged into the page), still too light to compete with the entries on it. */
export function closedTimeColor(theme: Theme): string {
  return alpha(theme.palette.text.secondary, 0.07)
}
