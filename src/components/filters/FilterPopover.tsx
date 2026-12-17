import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import { thinScrollbar } from '../../theme'

interface FilterPopoverProps {
  id: string
  /** The element it opens from; null while closed. */
  anchor: HTMLElement | null
  onClose: () => void
  /** Not drawn (the pill already says what is filtered): the panel's accessible name. */
  title: string
  /** The width of the popover, in px. */
  width?: number
  /** Shows all of the content, however tall (a form, not a list); the default is a list that scrolls past 320px. */
  fitContent?: boolean
  children: ReactNode
}

/** The panel of a filter's choices, shared by the table header's funnel and the board's filter chips. */
export function FilterPopover({ id, anchor, onClose, title, width = 280, fitContent = false, children }: FilterPopoverProps) {
  return (
    <Popover
      id={id}
      open={anchor !== null}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      // A list scrolls inside its box; fitted content has no box, so only a window too short for it scrolls the panel.
      slotProps={{
        paper: { role: 'dialog', 'aria-label': title, sx: { mt: 0.5, width, ...(fitContent ? { overflowY: 'auto' } : { overflow: 'hidden' }) } },
      }}
    >
      {fitContent ? children : <Box sx={{ maxHeight: 320, overflowY: 'auto', ...thinScrollbar }}>{children}</Box>}
    </Popover>
  )
}
