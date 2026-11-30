import { useState, type MouseEvent as ReactMouseEvent } from 'react'
import { useDraggable } from '@dnd-kit/core'
import CarRepairIcon from '@mui/icons-material/CarRepair'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { CARD_GAP, SLOT_GUTTER_WIDTH } from '../../appointments/gridConstants'
import { entryBodyTint, entryFaceSx, entrySecondaryColor, entryTint } from '../entryAppearance'
import type { EntrySegment } from '../entrySegments'
import { ENTRY_CARD_ATTRIBUTE, entryPalette } from '../technicianUtils'
import type { CalendarEntry } from '../types'
import type { EntryLabels } from './CalendarEntryCard'
import { BayOvertimeInfo } from './BayOvertimeInfo'
import { OvertimeArrow, OvertimeBadge } from './OvertimeArrow'

// The card's vertical paddings (4 + 4) and borders (1 + 1), and the heights of its text lines (body2 and caption).
const CARD_CHROME_PX = 10
const TITLE_LINE_PX = 18
const CAPTION_LINE_PX = 16
// A card never grows wider than this, however wide the day's column is: a lone job doesn't fill the column edge to edge,
// and the free strip beside it stays clear for adding the next one.
const MAX_CARD_WIDTH_PX = 168
// From this height the card has a paler body under its header (see `entryBodyTint`).
const TALL_CARD_PX = 120

/** What an entry's row stands for: it decides the icon in front of the name. */
export type ResourceKind = 'technician' | 'serviceBay'

interface WeekEntryCardProps {
  entry: CalendarEntry
  /** The part of the entry on the day of this card, and that day (an entry can have a card on several days). */
  segment: EntrySegment
  dateIso: string
  /** The entry goes on above / below the card: from the previous day or the cut-off time, into the next day or beyond. */
  cutBefore: boolean
  cutAfter: boolean
  resourceKind: ResourceKind
  labels: EntryLabels
  top: number
  height: number
  /** The card's column among the entries that overlap it in time, and how many columns they share. */
  column: number
  columnCount: number
  /** The entry is being dragged, by this card or by one of its cards on another day: all of them are shown faded. */
  entryDragged: boolean
  onEdit: (entry: CalendarEntry) => void
  onDelete: (entry: CalendarEntry) => void
}

function ContinuationArrow({ side, palette }: { side: 'top' | 'bottom'; palette: 'primary' | 'appointment' }) {
  const Icon = side === 'top' ? KeyboardArrowUpIcon : KeyboardArrowDownIcon

  return (
    <Icon
      aria-hidden
      sx={{
        position: 'absolute',
        left: '50%',
        [side]: 0,
        transform: 'translateX(-50%)',
        fontSize: 16,
        color: `${palette}.dark`,
        pointerEvents: 'none',
      }}
    />
  )
}

/** "#123" for a work order's entry, "Appointment 45" for an appointment's. */
function useParentLabel(entry: CalendarEntry): string {
  const { t } = useTranslation()
  return entry.kind === 'appointment' ? t('jobs.entry.appointmentTitle', { number: entry.parentNumber }) : `#${entry.parentNumber}`
}

/** An entry of the week view: a card positioned by its start time and duration along the day column. */
export function WeekEntryCard({
  entry,
  segment,
  dateIso,
  cutBefore,
  cutAfter,
  resourceKind,
  labels,
  top,
  height,
  column,
  columnCount,
  entryDragged,
  onEdit,
  onDelete,
}: WeekEntryCardProps) {
  const parentLabel = useParentLabel(entry)
  const [hovered, setHovered] = useState(false)
  const [infoHovered, setInfoHovered] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const menuOpen = !!menuAnchor

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `${entry.id}:${dateIso}`,
    // An entry drawn in several pieces (one card per day) is dragged by any of them: the calendar shows it as one cell.
    data: { entry, segment, dateIso },
  })

  const palette = entryPalette(entry)
  const Icon = resourceKind === 'serviceBay' ? CarRepairIcon : PersonOutlinedIcon
  const descriptions = entry.descriptions.map((description) => description.name).join(', ')
  // The day's width minus the free gutter is shared equally by the entries that overlap in time.
  const columnWidth = `((100% - ${CARD_GAP}px - ${SLOT_GUTTER_WIDTH}px) / ${columnCount})`
  // Only whole lines are drawn, never a clipped sliver of the next one: a short card keeps its name, a taller one adds
  // the time, and a tall one the order and the work. (The height minus the paddings and borders, against the line heights.)
  const room = height - CARD_CHROME_PX
  const showTime = room >= TITLE_LINE_PX + CAPTION_LINE_PX
  const showDetails = room >= TITLE_LINE_PX + 2 * CAPTION_LINE_PX
  // The full tint marks where the entry begins, and only there: the header of a tall card that starts the entry. A card
  // that carries on from before (the next day, or the cut-off time) is pale throughout, so it doesn't read as a new start.
  const startsEntry = !cutBefore
  const hasHeaderBand = height > TALL_CARD_PX && startsEntry
  const isPale = height > TALL_CARD_PX || !startsEntry

  function handleMenuOpen(event: ReactMouseEvent<HTMLElement>) {
    event.stopPropagation()
    setMenuAnchor(event.currentTarget)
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

  const tooltip = (
    <Stack spacing="2px">
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
        {entry.isOvertime ? `${segment.startLabel} – ${segment.endLabel}` : segment.rangeLabel}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.primary' }}>
        {entry.rowName}
      </Typography>
      <Typography variant="caption">{parentLabel}</Typography>
      {descriptions && <Typography variant="caption">{descriptions}</Typography>}
    </Stack>
  )

  return (
    // No tooltip while the entry is being dragged: the overlay shows it instead.
    <Tooltip
      title={entryDragged || isDragging || menuOpen || infoHovered ? '' : tooltip}
      enterDelay={500}
      // Above the card, so it doesn't cover the neighbouring entries that share the column.
      placement="top-start"
      slotProps={{
        tooltip: {
          // A light card like the other popups, instead of the default translucent dark one (grey text vanished on it).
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
        ref={setNodeRef}
        {...{ [ENTRY_CARD_ATTRIBUTE]: '' }}
        {...attributes}
        {...listeners}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onMouseMove={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
        sx={(theme) => ({
          position: 'absolute',
          top,
          left: `calc(${CARD_GAP}px + ${columnWidth} * ${column})`,
          width: `min(calc(${columnWidth} - ${CARD_GAP}px), ${MAX_CARD_WIDTH_PX}px)`,
          height,
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '6px',
          ...(cutBefore && { borderTopLeftRadius: 0, borderTopRightRadius: 0 }),
          ...(cutAfter && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
          ...entryFaceSx(theme, entry.kind),
          ...(isPale && { backgroundColor: entryBodyTint(theme, entry.kind) }),
          overflow: 'hidden',
          cursor: 'grab',
          touchAction: 'none',
          transition: 'box-shadow 120ms',
          // The DragOverlay shows the moving copy; the original (every card of it, on every day) stays in place, faded, until the drop.
          opacity: entryDragged || isDragging ? 0.35 : 1,
          '&:hover': { zIndex: 2, boxShadow: 2 },
          '&:focus-visible': { zIndex: 2, outline: `2px solid ${theme.palette.primary.dark}`, outlineOffset: 1 },
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        })}
      >
        {/* The header carries the full tint, so a tall card below it can be paler. */}
        <Box sx={(theme) => ({ px: 1, py: '4px', ...(hasHeaderBand && { backgroundColor: entryTint(theme, entry.kind) }) })}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '2px', minWidth: 0 }}>
            <Stack direction="row" spacing="4px" sx={{ alignItems: 'center', minWidth: 0 }}>
              <Icon sx={{ fontSize: 16, color: `${palette}.dark`, flexShrink: 0 }} />
              <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                {entry.rowName}
              </Typography>
              {entry.isOvertime && !entry.followsOvertime && <OvertimeBadge />}
            </Stack>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
              <IconButton
                size="small"
                aria-label={labels.menuAria}
                onClick={handleMenuOpen}
                sx={{ p: '2px', flexShrink: 0, opacity: hovered || menuOpen ? 1 : 0, '&:focus-visible': { opacity: 1 } }}
              >
                <MoreVertIcon fontSize="inherit" />
              </IconButton>
              {/* The booking's time is not the usual one: the corner says why. */}
              {entry.followsOvertime && <BayOvertimeInfo hasLinked={entry.hasLinked} onHoverChange={setInfoHovered} />}
            </Box>
          </Box>
          {showTime && (
            <Typography variant="caption" noWrap component="div" sx={(theme) => ({ color: entrySecondaryColor(theme), fontVariantNumeric: 'tabular-nums' })}>
              {segment.rangeLabel}
            </Typography>
          )}
          {showDetails && (
            <Typography variant="caption" noWrap component="div" sx={(theme) => ({ color: entrySecondaryColor(theme) })}>
              {descriptions ? `${parentLabel} · ${descriptions}` : parentLabel}
            </Typography>
          )}
        </Box>

        {/* The entry goes on past this card's edge: into the cut-off time or the neighbouring day. */}
        {cutBefore &&
          (entry.isOvertime ? (
            <OvertimeArrow direction="before" orientation="vertical" segment={segment} palette={palette} forBay={entry.followsOvertime} />
          ) : (
            <ContinuationArrow side="top" palette={palette} />
          ))}
        {cutAfter &&
          (entry.isOvertime ? (
            <OvertimeArrow direction="after" orientation="vertical" segment={segment} palette={palette} forBay={entry.followsOvertime} />
          ) : (
            <ContinuationArrow side="bottom" palette={palette} />
          ))}

        {/* The menu is portaled, but React still bubbles its pointer events up to the draggable card. */}
        <Menu
          anchorEl={menuAnchor}
          open={menuOpen}
          onClose={() => setMenuAnchor(null)}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <MenuItem onClick={handleEditClick}>{labels.edit}</MenuItem>
          <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
            {labels.delete}
          </MenuItem>
        </Menu>
      </Box>
    </Tooltip>
  )
}
