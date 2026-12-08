/** Width of a column; a board of more columns than fit scrolls sideways instead of squeezing them. */
export const COLUMN_MIN_WIDTH = 288

/**
 * What the page keeps around the board, in px: the app bar (64), the page's padding above and below (2 x 32), the toolbar
 * (40) and the gap under it (24). The board takes the rest of the window, so the columns scroll inside themselves and the
 * page never does.
 */
export const BOARD_CHROME = 64 + 64 + 40 + 24

/** On a short window the columns keep room for a few cards and the page scrolls instead. */
export const BOARD_MIN_HEIGHT = 480

/** The id of the draggable card, and what it carries: the phase it sits in. */
export interface DragData {
  phaseId: string
}
