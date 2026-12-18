import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/** The title over a grid of the vehicle page, with how many rows the grid holds in all (not just on this page). */
export function GridTitle({ title, count }: { title: string; count: number | undefined }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Typography variant="h5" component="h2">
        {title}
      </Typography>
      {count !== undefined && <Chip size="small" label={count} sx={{ fontVariantNumeric: 'tabular-nums' }} />}
    </Stack>
  )
}
