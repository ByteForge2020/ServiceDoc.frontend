import { useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import CarRepairIcon from '@mui/icons-material/CarRepair'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { InitialsAvatar } from '../../../components/InitialsAvatar'
import { formatShopDateParts } from '../../../utils/formatShopDateTime'
import { initials } from '../board/cardFormat'
import type { JobSummary, ServiceBayBookingSummary } from '../types'

type Timing = 'past' | 'now' | 'upcoming'

interface ScheduleItemBase {
  id: string
  scheduledTime: string
  minutes: number
  start: DateTime
  end: DateTime
  timing: Timing
}

type ScheduleItem =
  | (ScheduleItemBase & { kind: 'job'; job: JobSummary })
  | (ScheduleItemBase & { kind: 'booking'; booking: ServiceBayBookingSummary })

// A column layout shared by every row so that dates, types and names line up like in a table.
const ROW_COLUMNS = 'minmax(160px, 208px) 80px minmax(0, 1fr) 112px'

// The narrow variant (a dialog): who and what on top, when below, no separate type column: the avatar or the bay icon says it.
const COMPACT_ROW_COLUMNS = 'minmax(0, 1fr) auto'

interface WorkOrderScheduleProps {
  jobs: JobSummary[]
  bookings: ServiceBayBookingSummary[]
  /** The order is closed: nothing can be added, edited or deleted. */
  readOnly: boolean
  /** Two lines per row instead of a table row: for a column about 550px wide. */
  compact?: boolean
  /** A heading at the top of the panel; without it the buttons (or the first row) start the panel. */
  title?: string
  /** Replaces the default line shown when nothing is scheduled. */
  emptyText?: string
  onAddJob: () => void
  onAddBooking: () => void
  onEditJob: (job: JobSummary) => void
  onEditBooking: (booking: ServiceBayBookingSummary) => void
  onDeleteJob: (job: JobSummary) => void
  onDeleteBooking: (booking: ServiceBayBookingSummary) => void
}

function timingOf(start: DateTime, end: DateTime, now: DateTime): Timing {
  if (end <= now) {
    return 'past'
  }

  return start <= now ? 'now' : 'upcoming'
}

// What is still ahead comes first, nearest at the top; what is over follows, most recent first. The question a person
// opens this panel with is "what is next", not "what was the first thing booked".
function compareItems(a: ScheduleItem, b: ScheduleItem): number {
  const aPast = a.timing === 'past'
  const bPast = b.timing === 'past'

  if (aPast !== bPast) {
    return aPast ? 1 : -1
  }

  return aPast ? b.start.toMillis() - a.start.toMillis() : a.start.toMillis() - b.start.toMillis()
}

/** The jobs and the bay bookings of a work order in one list, upcoming first. */
export function WorkOrderSchedule({
  jobs,
  bookings,
  readOnly,
  compact = false,
  title,
  emptyText,
  onAddJob,
  onAddBooking,
  onEditJob,
  onEditBooking,
  onDeleteJob,
  onDeleteBooking,
}: WorkOrderScheduleProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()

  const items = useMemo(() => {
    const now = DateTime.now().setZone(zone)

    function build<T extends { id: string; scheduledTime: string; scheduledDurationMinutes: number }>(source: T) {
      const start = DateTime.fromISO(source.scheduledTime, { zone: 'utc' }).setZone(zone)
      const end = start.plus({ minutes: source.scheduledDurationMinutes })

      return {
        id: source.id,
        scheduledTime: source.scheduledTime,
        minutes: source.scheduledDurationMinutes,
        start,
        end,
        timing: timingOf(start, end, now),
      }
    }

    const all: ScheduleItem[] = [
      ...jobs.map((job) => ({ ...build(job), kind: 'job' as const, job })),
      ...bookings.map((booking) => ({ ...build(booking), kind: 'booking' as const, booking })),
    ]

    return all.sort(compareItems)
  }, [jobs, bookings, zone])

  return (
    <Box
      sx={{
        bgcolor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      {title && (
        <Typography variant="subtitle1" component="h3" sx={{ px: 2, pt: 1.5, pb: readOnly ? 1.5 : 0 }}>
          {title}
        </Typography>
      )}

      {!readOnly && (
        <Box sx={{ display: 'flex', gap: 1, px: 2, py: 1.5 }}>
          <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={onAddJob}>
            {t('workOrders.jobsTable.addJob')}
          </Button>
          <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={onAddBooking}>
            {t('workOrders.jobsTable.bookServiceBay')}
          </Button>
        </Box>
      )}

      {items.length === 0 ? (
        <Typography
          variant="body2"
          sx={{
            px: 2,
            py: 1.5,
            color: 'text.secondary',
            ...((!readOnly || title) && { borderTop: '1px solid', borderColor: 'divider' }),
          }}
        >
          {emptyText ?? (readOnly ? t('workOrders.jobsTable.nothingScheduled') : t('workOrders.schedule.empty'))}
        </Typography>
      ) : (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {items.map((item) => (
            <ScheduleRow
              key={`${item.kind}-${item.id}`}
              item={item}
              readOnly={readOnly}
              compact={compact}
              topBorderless={readOnly && !title}
              onEdit={() => (item.kind === 'job' ? onEditJob(item.job) : onEditBooking(item.booking))}
              onDelete={() => (item.kind === 'job' ? onDeleteJob(item.job) : onDeleteBooking(item.booking))}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}

interface ScheduleRowProps {
  item: ScheduleItem
  readOnly: boolean
  compact: boolean
  topBorderless: boolean
  onEdit: () => void
  onDelete: () => void
}

function ScheduleRow({ item, readOnly, compact, topBorderless, onEdit, onDelete }: ScheduleRowProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)

  const isJob = item.kind === 'job'
  const name = isJob ? item.job.assignedUserName : item.booking.serviceBayName
  const descriptions = isJob ? item.job.descriptions : item.booking.descriptions
  const description = descriptions.join(', ')
  const bayDeleted = !isJob && item.booking.isServiceBayDeleted
  const past = item.timing === 'past'
  const editable = !readOnly && !bayDeleted
  const tone = past ? 'text.secondary' : 'text.primary'

  const dayDiff = Math.round(item.start.startOf('day').diff(DateTime.now().setZone(zone).startOf('day'), 'days').days)
  const relativeDay = { '-1': 'yesterday', 0: 'today', 1: 'tomorrow' }[dayDiff]
  const date = formatShopDateParts(item.scheduledTime, zone)?.date ?? ''
  const dayLabel = relativeDay ? `${t(`workOrders.schedule.${relativeDay}`)}, ${date}` : date

  const clock = (value: DateTime) => value.toLocaleString(DateTime.TIME_24_SIMPLE)
  const hours = Math.floor(item.minutes / 60)
  const minutes = item.minutes % 60
  const hoursText = `${hours} ${t('common.timeField.hoursUnit')}`
  const minutesText = `${minutes} ${t('common.timeField.minutesUnit')}`
  const duration = hours === 0 ? minutesText : minutes === 0 ? hoursText : `${hoursText} ${minutesText}`
  const timeRange = `${clock(item.start)}–${clock(item.end)} · ${duration}`

  const who = (
    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, maxWidth: '100%' }}>
      {isJob ? (
        <InitialsAvatar initials={initials(name)} title={name} />
      ) : (
        <Box
          component="span"
          aria-hidden="true"
          sx={(theme) => ({
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: theme.spacing(3),
            height: theme.spacing(3),
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.warning.main, 0.16),
            color: 'warning.dark',
          })}
        >
          <CarRepairIcon sx={{ fontSize: 16 }} />
        </Box>
      )}
      <Typography component="span" noWrap title={description ? `${name} · ${description}` : name} sx={{ minWidth: 0 }}>
        <Typography component="span" variant="subtitle2" sx={{ color: tone }}>
          {name}
        </Typography>
        {description && (
          <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
            {' · '}
            {description}
          </Typography>
        )}
      </Typography>
      {bayDeleted && <Chip size="small" label={t('serviceBayBookings.deletedBay')} />}
    </Box>
  )

  const status = (
    <Typography
      component="span"
      variant={item.timing === 'now' ? 'captionStrong' : 'caption'}
      sx={{ color: item.timing === 'now' ? 'primary.dark' : 'text.secondary', whiteSpace: 'nowrap' }}
    >
      {item.timing === 'past' && t('workOrders.schedule.past')}
      {item.timing === 'now' && t('workOrders.schedule.now')}
    </Typography>
  )

  return (
    <Box
      component="li"
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        minHeight: theme.spacing(6),
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: item.timing === 'now' ? alpha(theme.palette.primary.main, 0.07) : 'background.paper',
        transition: `background-color ${theme.transitions.duration.shortest}ms`,
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        '&:hover': editable ? { bgcolor: theme.palette.action.hover } : undefined,
        // Without the buttons above it, the first row sits right under the panel's own frame.
        ...(topBorderless && { '&:first-of-type': { borderTop: 'none' } }),
      })}
    >
      <ButtonBase
        disabled={!editable}
        onClick={onEdit}
        sx={(theme) => ({
          flex: 1,
          minWidth: 0,
          display: 'grid',
          gridTemplateColumns: compact ? COMPACT_ROW_COLUMNS : ROW_COLUMNS,
          columnGap: 2,
          alignItems: 'center',
          justifyItems: 'start',
          textAlign: 'left',
          px: 2,
          py: 1,
          alignSelf: 'stretch',
          '&.Mui-disabled': { pointerEvents: 'none' },
          '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: '-2px' },
        })}
      >
        {compact ? (
          <>
            <Box component="span" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0, maxWidth: '100%' }}>
              {who}
              <Typography
                component="span"
                variant="caption"
                noWrap
                sx={{ pl: 4, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
              >
                {dayLabel} · {timeRange}
              </Typography>
            </Box>
            {status}
          </>
        ) : (
          <>
            <Box component="span" sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <Typography component="span" variant="subtitle2" noWrap sx={{ color: tone }}>
                {dayLabel}
              </Typography>
              <Typography component="span" variant="caption" noWrap sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                {timeRange}
              </Typography>
            </Box>

            <Chip size="small" label={t(isJob ? 'workOrders.schedule.job' : 'workOrders.schedule.booking')} />

            {who}

            {status}
          </>
        )}
      </ButtonBase>

      {!readOnly && (
        <>
          <IconButton
            size="small"
            aria-label={t(isJob ? 'jobs.jobCard.menuAria' : 'serviceBayBookings.menuAria')}
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            sx={{ mr: 1.5, color: 'text.secondary' }}
          >
            <MoreVertIcon fontSize="small" />
          </IconButton>
          <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => setMenuAnchor(null)}>
            {/* A deleted bay is not in the calendar, so there is nowhere to edit the booking: only deleting is offered. */}
            <MenuItem
              disabled={bayDeleted}
              onClick={() => {
                setMenuAnchor(null)
                onEdit()
              }}
            >
              {t(isJob ? 'jobs.jobCard.editJob' : 'serviceBayBookings.edit')}
            </MenuItem>
            <MenuItem
              onClick={() => {
                setMenuAnchor(null)
                onDelete()
              }}
              sx={{ color: 'error.main' }}
            >
              {t(isJob ? 'jobs.jobCard.deleteJob' : 'serviceBayBookings.delete')}
            </MenuItem>
          </Menu>
        </>
      )}
    </Box>
  )
}
