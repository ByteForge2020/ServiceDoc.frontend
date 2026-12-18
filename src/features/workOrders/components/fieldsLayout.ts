import type { SxProps, Theme } from '@mui/material/styles'

/**
 * How the fields of a customer / vehicle card are laid out. By default one per row (the work order form, three cards side
 * by side); compact packs the short ones two to a row, and a field that needs the width is given `FULL_ROW`.
 * Rows are 16px apart and the two columns 24px.
 */
export function fieldsLayout(compact: boolean | undefined): SxProps<Theme> {
  return compact
    ? { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, rowGap: 2, columnGap: 3 }
    : { display: 'flex', flexDirection: 'column', gap: 2 }
}

export const FULL_ROW: SxProps<Theme> = { gridColumn: '1 / -1' }
