import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatShopDateParts } from '../../../utils/formatShopDateTime'

/** A date over its time in the shop's zone; "—" when there is none. */
export function OrderDateCell({ value, zone }: { value: string | null; zone: string }) {
  const parts = formatShopDateParts(value, zone)

  if (!parts) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        —
      </Typography>
    )
  }

  return (
    <Stack sx={{ whiteSpace: 'nowrap' }}>
      <Typography variant="body1">{parts.date}</Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {parts.time}
      </Typography>
    </Stack>
  )
}
