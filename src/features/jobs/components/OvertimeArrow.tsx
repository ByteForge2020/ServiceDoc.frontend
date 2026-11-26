import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import { useTranslation } from 'react-i18next'
import type { EntrySegment } from '../entrySegments'
import { useEntryNavigation } from '../entryNavigation'

interface OvertimeArrowProps {
  /** Where the entry goes on: before the card (from the previous day or the cut-off time) or after it. */
  direction: 'before' | 'after'
  /** The day view draws entries along a row (arrows left / right), the week view along a column (arrows up / down). */
  orientation: 'horizontal' | 'vertical'
  segment: EntrySegment
  palette: 'primary' | 'appointment'
  /** A bay booking that follows an overtime job: the text says the bay is held, not that work is overtime. */
  forBay?: boolean
}

/**
 * The arrow at the edge of an overtime card that goes on past it. It says where the job ends (or started) and, in a
 * calendar that can change its date, a click on it goes to that day.
 */
export function OvertimeArrow({ direction, orientation, segment, palette, forBay = false }: OvertimeArrowProps) {
  const { t } = useTranslation()
  const navigate = useEntryNavigation()

  const text =
    direction === 'after'
      ? t(forBay ? 'overtime.bayEndsAt' : 'overtime.endsAt', { time: segment.endLabel })
      : t(forBay ? 'overtime.bayStartedAt' : 'overtime.startedAt', { time: segment.startLabel })
  const targetDateIso = direction === 'after' ? segment.endDateIso : segment.startDateIso

  const Icon =
    orientation === 'horizontal'
      ? direction === 'after'
        ? ChevronRightIcon
        : ChevronLeftIcon
      : direction === 'after'
        ? KeyboardArrowDownIcon
        : KeyboardArrowUpIcon

  function handleClick(event: ReactMouseEvent<HTMLElement>) {
    event.stopPropagation()
    navigate?.(targetDateIso)
  }

  // The card is dragged by pressing it: pressing the arrow must not start a drag.
  function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
    event.stopPropagation()
  }

  const position =
    orientation === 'horizontal'
      ? { top: '50%', [direction === 'after' ? 'right' : 'left']: 0, transform: 'translateY(-50%)' }
      : { left: '50%', [direction === 'after' ? 'bottom' : 'top']: 0, transform: 'translateX(-50%)' }

  return (
    <Tooltip title={text} placement="top" arrow>
      <Box
        role={navigate ? 'button' : undefined}
        aria-label={text}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        sx={{
          position: 'absolute',
          ...position,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: `${palette}.dark`,
          cursor: navigate ? 'pointer' : 'default',
          borderRadius: '4px',
          '&:hover': navigate ? { bgcolor: 'action.hover' } : undefined,
        }}
      >
        <Icon sx={{ fontSize: orientation === 'horizontal' ? 18 : 16 }} />
      </Box>
    </Tooltip>
  )
}

/** The small «overtime» mark on a card. */
export function OvertimeBadge() {
  const { t } = useTranslation()

  return (
    <Box
      component="span"
      sx={{
        flexShrink: 1,
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        px: '4px',
        borderRadius: '4px',
        fontSize: 10,
        lineHeight: '14px',
        fontWeight: 600,
        color: 'warning.dark',
        bgcolor: 'warning.light',
        opacity: 0.9,
      }}
    >
      {t('overtime.badge')}
    </Box>
  )
}
