// Customer, vehicle and notes share what is left. On a narrow screen the table scrolls sideways rather than squeezing them.
export const COLUMN_WIDTH = { expand: 48, number: 208, phase: 192, responsible: 192, date: 192 }
export const TABLE_MIN_WIDTH = 1560

// Every row has the same height (a row only grows when its text wraps onto a second line, in a narrow window), so a
// full page has a known height: the table is kept at least that high, and a page with fewer orders leaves white space
// instead of shrinking and pulling the pager up. It is the height a one-line row takes anyway (cell padding, the chip
// and the brand logo), so a full page is not stretched, and with the toolbar kept to one row, a full page and its pager
// fit a laptop screen without scrolling.
// The numbers are what the browser measures (header: cell padding, one line of bold text and its border), not a guess: a
// minimum even a few pixels short makes the pager jump by that much when the page changes.
export const HEADER_HEIGHT = 57
export const ROW_HEIGHT = 66
// Each order has a second, collapsed row for its jobs; it takes only its border (half a pixel).
const COLLAPSED_ROW_BORDER = 0.5
// The table's frame (1px on each side) is part of its height.
const FRAME_BORDER = 2

export function fullPageTableHeight(pageSize: number): number {
  return HEADER_HEIGHT + pageSize * (ROW_HEIGHT + COLLAPSED_ROW_BORDER) + FRAME_BORDER
}
