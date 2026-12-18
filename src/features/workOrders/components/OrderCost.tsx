import Typography from '@mui/material/Typography'
import { useFormatMoney } from '../useFormatMoney'

/** An order's cost in a list cell. An order with nothing priced yet shows zero, quieter, so the column has a figure on every line. */
export function OrderCost({ value }: { value: number }) {
  const formatMoney = useFormatMoney()

  return (
    <Typography
      variant="body1"
      sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: value > 0 ? 'text.primary' : 'text.secondary' }}
    >
      {formatMoney(value)}
    </Typography>
  )
}
