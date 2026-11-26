import type { PointerEvent as ReactPointerEvent } from 'react'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'

interface BayOvertimeInfoProps {
  /** Employees are working in the slot: the booking follows their overtime work (else it only stayed counted that way). */
  hasLinked: boolean
  fontSize?: number
  /** Lets a card hide its own tooltip while this one is open, so the two don't stack. */
  onHoverChange?: (hovered: boolean) => void
}

/**
 * The «!» on a bay booking that is counted straight through because the overtime job of its slot pulls it along: its
 * time is not the usual one (closed hours don't pause it), so the booking says why on hover, focus or touch.
 */
export function BayOvertimeInfo({ hasLinked, fontSize = 16, onHoverChange }: BayOvertimeInfoProps) {
  const { t } = useTranslation()

  // The card is dragged by pressing it: pressing the icon must not start a drag.
  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    event.stopPropagation()
  }

  return (
    <Tooltip
      title={
        <Stack spacing="2px">
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {t('overtime.bayTitle')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t(hasLinked ? 'overtime.bayFollows' : 'overtime.bayStandalone')}
          </Typography>
        </Stack>
      }
      placement="top-end"
      enterDelay={100}
      enterTouchDelay={0}
      leaveTouchDelay={6000}
      slotProps={{
        tooltip: {
          sx: {
            maxWidth: 280,
            px: 1.5,
            py: 1,
            bgcolor: 'background.paper',
            color: 'text.primary',
            border: 1,
            borderColor: 'divider',
            borderRadius: '8px',
            boxShadow: 3,
          },
        },
      }}
    >
      <Box
        component="span"
        role="img"
        tabIndex={0}
        aria-label={t('overtime.bayTitle')}
        onPointerDown={handlePointerDown}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}
        sx={{
          display: 'inline-flex',
          flexShrink: 0,
          color: 'warning.dark',
          cursor: 'help',
          borderRadius: '50%',
          '&:focus-visible': { outline: '2px solid', outlineColor: 'warning.dark', outlineOffset: 1 },
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize }} />
      </Box>
    </Tooltip>
  )
}
