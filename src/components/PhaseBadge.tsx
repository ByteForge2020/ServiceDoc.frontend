import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { PhaseSystemType } from '../api/phasesApi'
import { phaseTone } from '../theme'

interface PhaseBadgeProps {
  name: string
  type: PhaseSystemType
}

/** A phase as a coloured dot and its name, in the tone the board and the customer's page give it: new is grey, closed is green, the rest blue. */
export function PhaseBadge({ name, type }: PhaseBadgeProps) {
  const tone = type === 'Closed' ? phaseTone.closed : type === 'NoPhase' ? phaseTone.noPhase : phaseTone.custom

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <Box
        aria-hidden
        sx={(theme) => ({ flexShrink: 0, width: theme.spacing(1), height: theme.spacing(1), borderRadius: '50%', bgcolor: tone.dot })}
      />
      <Typography variant="subtitle2" noWrap sx={{ color: tone.fg }}>
        {name}
      </Typography>
    </Box>
  )
}
