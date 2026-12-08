import type { ReactNode } from 'react'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface FilterPopoverProps {
  id: string
  /** The element it opens from; null while closed. */
  anchor: HTMLElement | null
  onClose: () => void
  title: string
  /** The width of the popover, in px. */
  width?: number
  children: ReactNode
}

/** The panel of a filter's choices, shared by the table header's funnel and the board's filter chips. */
export function FilterPopover({ id, anchor, onClose, title, width = 280, children }: FilterPopoverProps) {
  return (
    <Popover
      id={id}
      open={anchor !== null}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{ paper: { sx: { mt: 0.5, width, borderRadius: '12px' } } }}
    >
      <Stack spacing={2} sx={{ p: 2 }}>
        <Typography variant="h5" component="h3">
          {title}
        </Typography>
        {children}
      </Stack>
    </Popover>
  )
}
