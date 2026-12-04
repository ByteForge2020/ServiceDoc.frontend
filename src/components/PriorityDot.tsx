import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import { isPriorityColorKey } from '../utils/priorityColor'

interface PriorityDotProps {
  colorKey: string | null | undefined
  size?: number
  /** Names the colour for screen readers and as a tooltip; without it the dot is decorative. */
  label?: string
}

/** A round swatch of a priority palette colour (grey for an unknown key). */
export function PriorityDot({ colorKey, size = 16, label }: PriorityDotProps) {
  const theme = useTheme()

  return (
    <Box
      component="span"
      role={label ? 'img' : undefined}
      aria-label={label}
      title={label}
      sx={{
        display: 'block',
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        bgcolor: theme.palette.priority[isPriorityColorKey(colorKey) ? colorKey : 'grey'],
      }}
    />
  )
}
