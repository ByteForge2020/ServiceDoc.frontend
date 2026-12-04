import Chip from '@mui/material/Chip'
import { alpha, useTheme } from '@mui/material/styles'
import { isPriorityColorKey } from '../utils/priorityColor'

/** A maintenance priority: its name on a tint of the palette colour the shop picked (grey for an unknown key). */
export function PriorityChip({ colorKey, label }: { colorKey: string | null | undefined; label: string }) {
  const theme = useTheme()
  const color = theme.palette.priority[isPriorityColorKey(colorKey) ? colorKey : 'grey']

  return <Chip size="small" label={label} sx={{ bgcolor: alpha(color, 0.2), border: `1px solid ${alpha(color, 0.6)}`, color: 'text.primary' }} />
}
