import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

interface PublicOrderLineProps {
  name: string
  detail: string
  /** Already formatted; null for a line with no price. */
  amount: string | null
}

/** One line of the slip: what it is on the left with a quiet line of how it adds up, the amount on the right. */
export function PublicOrderLine({ name, detail, amount }: PublicOrderLineProps) {
  return (
    <Box
      component="li"
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        columnGap: 2,
        py: 1.5,
        '& + &': { borderTop: '1px dotted', borderColor: 'divider' },
        '&:first-of-type': { pt: 1 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body1" sx={{ overflowWrap: 'anywhere' }}>
          {name}
        </Typography>
        {detail && (
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
            {detail}
          </Typography>
        )}
      </Box>
      <Typography
        variant="body1"
        sx={{ color: amount === null ? 'text.secondary' : 'text.primary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {amount ?? '—'}
      </Typography>
    </Box>
  )
}
