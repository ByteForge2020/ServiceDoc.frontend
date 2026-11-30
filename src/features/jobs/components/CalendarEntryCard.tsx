import { useState, type MouseEvent as ReactMouseEvent } from 'react'
import { useDraggable } from '@dnd-kit/core'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { alpha, keyframes } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import type { CalendarEntry } from '../types'
import { entryFaceSx, entrySecondaryColor } from '../entryAppearance'
import { ENTRY_CARD_ATTRIBUTE, ENTRY_ID_ATTRIBUTE, entryPalette } from '../technicianUtils'
import { visiblePart, type EntrySegment } from '../entrySegments'
import { PX_PER_MINUTE } from '../gridConstants'
import type { TimeRange } from '../workingHours'
import { BayOvertimeInfo } from './BayOvertimeInfo'
import { OvertimeArrow, OvertimeBadge } from './OvertimeArrow'

// A short ring pulse that draws the eye to the entry being edited when the calendar opens.
const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 var(--pulse-color); }
  100% { box-shadow: 0 0 0 10px transparent; }
`

/** Texts that differ between the calendars (jobs / service bay bookings). */
export interface EntryLabels {
  menuAria: string
  edit: string
  delete: string
}

interface CalendarEntryCardProps {
  entry: CalendarEntry
  /** The part of the entry on the day shown. */
  segment: EntrySegment
  /** The day the part is on: an entry can have a part on several of the days the timeline shows, each its own draggable. */
  dateIso: string
  /** The stretch of the day the timeline draws; the card is positioned in it and cut at its edges. */
  range: TimeRange
  /** The working hours the part is cut to (null: not cut, e.g. a day off). */
  openHours: TimeRange | null
  labels: EntryLabels
  onEdit: (entry: CalendarEntry) => void
  onDelete: (entry: CalendarEntry) => void
  onHoverStart?: () => void
  /** Locked: shown dimmed, with no menu and no dragging. */
  disabled?: boolean
  /** Pulses briefly to point out the entry the calendar was opened for. */
  highlighted?: boolean
}

/** "#123" for a work order's entry, "Appointment 45" (with an icon) for an appointment's. */
export function EntryTitle({ entry }: { entry: CalendarEntry }) {
  const { t } = useTranslation()
  const palette = entryPalette(entry)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
      {entry.kind === 'appointment' && <CalendarMonthIcon sx={{ fontSize: 16, color: `${palette}.dark`, flexShrink: 0 }} />}
      <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
        {entry.kind === 'appointment' ? t('jobs.entry.appointmentTitle', { number: entry.parentNumber }) : `#${entry.parentNumber}`}
      </Typography>
    </Box>
  )
}

/** An arrow at a card's edge: the entry goes on past it (into the next or from the previous day, or the cut-off time). */
function ContinuationArrow({ side, palette }: { side: 'left' | 'right'; palette: 'primary' | 'appointment' }) {
  const Icon = side === 'left' ? ChevronLeftIcon : ChevronRightIcon

  return (
    <Icon
      aria-hidden
      sx={{
        position: 'absolute',
        top: '50%',
        [side]: 2,
        transform: 'translateY(-50%)',
        fontSize: 18,
        color: `${palette}.dark`,
        pointerEvents: 'none',
      }}
    />
  )
}

/** The entry's descriptions on one line, or null when it has none. */
function descriptionsText(entry: CalendarEntry): string | null {
  return entry.descriptions.length > 0 ? entry.descriptions.map((description) => description.name).join(', ') : null
}

export function CalendarEntryCard({
  entry,
  segment,
  dateIso,
  range,
  openHours,
  labels,
  onEdit,
  onDelete,
  onHoverStart,
  disabled = false,
  highlighted = false,
}: CalendarEntryCardProps) {
  const { t } = useTranslation()
  const [hovered, setHovered] = useState(false)
  const [infoHovered, setInfoHovered] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const menuOpen = !!menuAnchor

  // An entry drawn in several pieces is dragged too: the calendar shows it as one cell while it moves.
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `${entry.id}:${dateIso}`,
    data: { entry, segment },
    disabled,
  })

  const part = visiblePart(segment, range, openHours)
  if (!part) {
    return null
  }

  // Pieces that meet at midnight (an overtime job through the night) are one bar across the day line: no arrow, no edge there.
  const joinedBefore = !!segment.joinsPrevious && part.startMinutes === range.startMinutes
  const joinedAfter = !!segment.joinsNext && part.endMinutes === range.endMinutes
  const arrowBefore = part.cutBefore && !joinedBefore
  const arrowAfter = part.cutAfter && !joinedAfter

  const text = descriptionsText(entry)
  const palette = entryPalette(entry)
  const left = (part.startMinutes - range.startMinutes) * PX_PER_MINUTE
  const width = Math.max((part.endMinutes - part.startMinutes) * PX_PER_MINUTE, 8)

  function handleMenuOpen(event: ReactMouseEvent<HTMLElement>) {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
  }

  function handleMenuClose() {
    setMenuAnchor(null)
  }

  function handleEditClick(event: ReactMouseEvent<HTMLElement>) {
    event.stopPropagation()
    setMenuAnchor(null)
    onEdit(entry)
  }

  function handleDeleteClick(event: ReactMouseEvent<HTMLElement>) {
    event.stopPropagation()
    setMenuAnchor(null)
    onDelete(entry)
  }

  const card = (
    <Box
      ref={setNodeRef}
      {...{ [ENTRY_CARD_ATTRIBUTE]: '', [ENTRY_ID_ATTRIBUTE]: entry.id }}
      {...attributes}
      {...listeners}
      onMouseEnter={() => {
        setHovered(true)
        onHoverStart?.()
      }}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      sx={(theme) => ({
        position: 'absolute',
        top: 0,
        bottom: 0,
        left,
        width,
        borderRadius: '6px',
        ...(part.cutBefore && { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }),
        ...(part.cutAfter && { borderTopRightRadius: 0, borderBottomRightRadius: 0 }),
        ...entryFaceSx(theme, entry.kind),
        ...(joinedBefore && { borderLeftWidth: 0 }),
        ...(joinedAfter && { borderRightWidth: 0 }),
        overflow: 'hidden',
        px: 1,
        py: '4px',
        // Room for the arrows that show the entry goes on.
        ...(arrowBefore && { pl: '20px' }),
        ...(arrowAfter && { pr: '20px' }),
        cursor: disabled ? 'default' : 'grab',
        touchAction: disabled ? 'auto' : 'none',
        transition: 'box-shadow 120ms',
        // The DragOverlay shows the moving copy; the original stays in place, faded, until the drop.
        opacity: isDragging ? 0.35 : disabled ? 0.5 : 1,
        '&:hover': disabled ? undefined : { zIndex: 1, boxShadow: 2 },
        '&:focus-visible': { zIndex: 1, outline: `2px solid ${theme.palette.primary.dark}`, outlineOffset: 1 },
        '--pulse-color': alpha(theme.palette[palette].main, 0.6),
        animation: highlighted ? `${pulse} 900ms ease-out 3` : 'none',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', animation: 'none' },
      })}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '2px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0 }}>
          <EntryTitle entry={entry} />
          {entry.isOvertime && !entry.followsOvertime && <OvertimeBadge />}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
          {!disabled && (
            <IconButton
              size="small"
              aria-label={labels.menuAria}
              onClick={handleMenuOpen}
              sx={{ p: '2px', flexShrink: 0, opacity: hovered || menuOpen ? 1 : 0, '&:focus-visible': { opacity: 1 } }}
            >
              <MoreVertIcon fontSize="inherit" />
            </IconButton>
          )}
          {/* The booking's time is not the usual one: the corner says why. */}
          {entry.followsOvertime && <BayOvertimeInfo hasLinked={entry.hasLinked} onHoverChange={setInfoHovered} />}
        </Box>
      </Box>
      {/* The work, when it is named, and always when it runs: the bar's edges can't be read to the minute. */}
      {text && (
        <Typography variant="caption" noWrap component="div" title={text} sx={(theme) => ({ color: entrySecondaryColor(theme) })}>
          {text}
        </Typography>
      )}
      <Typography variant="caption" noWrap component="div" sx={(theme) => ({ color: entrySecondaryColor(theme), fontVariantNumeric: 'tabular-nums' })}>
        {segment.rangeLabel}
      </Typography>

      {arrowBefore &&
        (entry.isOvertime ? (
          <OvertimeArrow direction="before" orientation="horizontal" segment={segment} palette={palette} forBay={entry.followsOvertime} />
        ) : (
          <ContinuationArrow side="left" palette={palette} />
        ))}
      {arrowAfter &&
        (entry.isOvertime ? (
          <OvertimeArrow direction="after" orientation="horizontal" segment={segment} palette={palette} forBay={entry.followsOvertime} />
        ) : (
          <ContinuationArrow side="right" palette={palette} />
        ))}

      {/* The menu is portaled, but React still bubbles its pointer events up to the draggable card. */}
      <Menu anchorEl={menuAnchor} open={menuOpen} onClose={handleMenuClose} onPointerDown={(event) => event.stopPropagation()}>
        <MenuItem onClick={handleEditClick}>{labels.edit}</MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
          {labels.delete}
        </MenuItem>
      </Menu>
    </Box>
  )

  if (!entry.isOvertime) {
    return card
  }

  // An overtime job can run far past the edge of what is drawn: the tooltip gives the whole span with its dates.
  const parentLabel =
    entry.kind === 'appointment' ? t('jobs.entry.appointmentTitle', { number: entry.parentNumber }) : `#${entry.parentNumber}`

  return (
    <Tooltip
      title={isDragging || menuOpen || infoHovered ? '' : (
        <Stack spacing="2px">
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {`${segment.startLabel} – ${segment.endLabel}`}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.primary' }}>
            {entry.rowName}
          </Typography>
          <Typography variant="caption">{`${parentLabel} · ${t(entry.followsOvertime ? 'overtime.bayBadge' : 'overtime.badge')}`}</Typography>
        </Stack>
      )}
      enterDelay={500}
      placement="top-start"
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
      {card}
    </Tooltip>
  )
}

/** The copy of an entry card that follows the pointer while dragging; sized by DragOverlay to match the original. */
export function CalendarEntryCardPreview({ entry, rangeLabel }: { entry: CalendarEntry; rangeLabel: string }) {
  const text = descriptionsText(entry)

  return (
    <Box
      sx={(theme) => ({
        height: '100%',
        borderRadius: '6px',
        ...entryFaceSx(theme, entry.kind, { dragging: true }),
        boxShadow: 4,
        overflow: 'hidden',
        px: 1,
        py: '4px',
        cursor: 'grabbing',
      })}
    >
      <EntryTitle entry={entry} />
      <Typography variant="caption" noWrap component="div" sx={(theme) => ({ color: entrySecondaryColor(theme) })}>
        {text ?? rangeLabel}
      </Typography>
    </Box>
  )
}
