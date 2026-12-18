// The two grids of the vehicle's work orders tab share these widths (fixed table layout), so the order number, the phase
// and the dates line up from one grid to the other; the columns left over take what remains.
export const GRID_COLUMN_WIDTH = { number: 208, phase: 176, date: 120 }

// Both grids and the summary's counters ask for the first page of this size, so they share one request.
export const GRID_PAGE_SIZE = 10

// A lower header row than the table default (16px above and below the title; here 8px): the two grids are small, and a tall header
// is most of what they show when they hold a row or two.
export const GRID_HEAD_SX = { '& .MuiTableCell-head': { paddingTop: 1, paddingBottom: 1 } } as const

// Both grids are this wide at least, and then share their free columns equally: the work orders grid keeps an empty
// column where the rejected services grid has the service, so its cost stands right under the rejection reason.
export const GRID_MIN_WIDTH = 880
