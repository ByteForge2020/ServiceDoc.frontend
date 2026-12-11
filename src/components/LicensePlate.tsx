import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { controlBorder, monoFontFamily } from '../theme'

interface LicensePlateProps {
  value: string
  /**
   * `framed` is a white tag with a thin border, for a card. `plain` is the same monospaced text with no frame, a quiet
   * second line under a name in a table, where a frame on every row would turn the column into a stack of boxes.
   */
  variant?: 'framed' | 'plain'
}

/** A registration plate, so it reads as the car's identifier among plain text. */
export function LicensePlate({ value, variant = 'framed' }: LicensePlateProps) {
  const framed = variant === 'framed'

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        ...(framed && {
          height: (theme) => theme.spacing(3),
          px: 1,
          border: '1px solid',
          borderColor: controlBorder,
          borderRadius: '6px',
          bgcolor: 'background.paper',
        }),
      }}
    >
      <Typography
        variant="overline"
        sx={{ color: framed ? 'text.primary' : 'text.secondary', fontFamily: monoFontFamily, whiteSpace: 'nowrap' }}
      >
        {value}
      </Typography>
    </Box>
  )
}
