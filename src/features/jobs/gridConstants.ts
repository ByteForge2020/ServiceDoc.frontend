export const PX_PER_MINUTE = 3
export const SLOT_MINUTES = 30
export const SNAP_MINUTES = 5
export const ROW_HEIGHT = 64
export const NAME_COLUMN_WIDTH = 220
export const HEADER_HEIGHT = 48
export const MINUTES_PER_DAY = 24 * 60
// The day calendar is one timeline of whole days side by side: a day is as wide as its 24 hours.
export const DAY_WIDTH = MINUTES_PER_DAY * PX_PER_MINUTE
export const DAY_LABEL_HEIGHT = 28
export const TICK_ROW_HEIGHT = 36
export const TIMELINE_HEADER_HEIGHT = DAY_LABEL_HEIGHT + TICK_ROW_HEIGHT
// Days shown on each side of the selected day: the timeline never holds more.
export const BUFFER_DAYS = 1
// Days fetched beyond the ones shown on each side, so the day that comes into view next is already there.
export const FETCH_BUFFER_DAYS = 3
// Dragging a job within this distance of the left/right screen edge moves the selected date by one day.
export const EDGE_ZONE_PX = 140
export const EDGE_FIRST_SHIFT_DELAY_MS = 600
export const EDGE_REPEAT_DELAY_MS = 1000
export const EDGE_TICK_MS = 100
