import type { ReactNode } from 'react'
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'

interface InfoHintProps {
  title: ReactNode
  /** What a screen reader says for the button; the tooltip text alone is not announced as its name. */
  label: string
}

export function InfoHint({ title, label }: InfoHintProps) {
  return (
    // A tap opens the tooltip at once: on a touch screen there is no hover to show it.
    <Tooltip title={title} enterTouchDelay={0} leaveTouchDelay={5000}>
      <IconButton size="small" aria-label={label} sx={{ color: 'text.secondary' }}>
        <HelpOutlineOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  )
}
