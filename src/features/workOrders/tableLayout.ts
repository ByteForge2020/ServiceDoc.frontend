// Customer and vehicle share what is left. On a narrow screen the table scrolls sideways rather than squeezing them.
export const COLUMN_WIDTH = { expand: 48, number: 208, phase: 192, responsible: 192, amount: 160, date: 192 }
export const TABLE_MIN_WIDTH = 1500

// Every row has the same height (a row only grows when its text wraps onto a second line, in a narrow window): the
// height a one-line row takes (cell padding, the chip and the brand logo), and the header's (cell padding, one line of
// bold text and its border), as the browser measures them.
export const HEADER_HEIGHT = 57
export const ROW_HEIGHT = 66
