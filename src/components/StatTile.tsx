import type { ReactNode } from 'react'
import CardActionArea from '@mui/material/CardActionArea'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'

interface StatTileProps {
  label: string
  value: number
  /** A small mark in front of the label: a colour dot or an icon. */
  indicator?: ReactNode
  /** The tile is a filter that is on: it takes the primary colour. */
  selected: boolean
  onClick: () => void
}

/** A number with a name that is also a filter: pressing it narrows the list below to what it counts. */
export function StatTile({ label, value, indicator, selected, onClick }: StatTileProps) {
  return (
    <Paper
      variant="outlined"
      sx={(theme) => ({
        borderRadius: '12px',
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: selected ? alpha(theme.palette.primary.main, 0.06) : 'background.paper',
        transition: theme.transitions.create(['border-color', 'background-color']),
        '&:hover': { borderColor: selected ? 'primary.main' : 'text.disabled' },
      })}
    >
      <CardActionArea onClick={onClick} aria-pressed={selected} sx={{ borderRadius: '12px', p: 2 }}>
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minHeight: 24 }}>
            {indicator}
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }} noWrap>
              {label}
            </Typography>
          </Stack>
          <Typography variant="h2" component="div">
            {value}
          </Typography>
        </Stack>
      </CardActionArea>
    </Paper>
  )
}
