import { useState, type ReactNode } from 'react'
import CarRepairIcon from '@mui/icons-material/CarRepair'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { DateNavButton } from '../../../components/DateNavButton'
import { AppBarActions } from '../../../components/layout/AppBarActions'
import { formatWeekRangeCompact, mondayOfWeek } from '../../appointments/weekUtils'
import { entryFaceSx } from '../entryAppearance'
import { EntryNavigationContext } from '../entryNavigation'
import { useShopNow } from '../useShopNow'
import { FREE_MODE, type CalendarTabKey, type CalendarTabProps, type CalendarView } from '../types'
import { ServiceBaysCalendarTab } from './ServiceBaysCalendarTab'
import { TechniciansTab } from './TechniciansTab'

const CALENDAR_VIEWS: CalendarView[] = ['day', 'week']

// The app bar already holds the title, the date bar, the view switch and the sign-out button (about 1010px); the 280px filter
// fits beside them from this width on. Below it the bar would push the switch and sign-out out of the window.
const APP_BAR_FILTER_MIN_WIDTH = 1366

/** Tells the two kinds of entries apart: work orders' (solid) and appointments' (dashed, tentative). */
function CalendarLegend() {
  const { t } = useTranslation()

  return (
    <Stack direction="row" spacing={3} sx={{ alignItems: 'center', flexShrink: 0 }}>
      {(['order', 'appointment'] as const).map((kind) => (
        <Stack key={kind} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          {/* A miniature of the cards themselves, so the legend can't drift from what it explains. */}
          <Box aria-hidden sx={(theme) => ({ width: 24, height: 16, borderRadius: '6px', ...entryFaceSx(theme, kind) })} />
          <Typography variant="caption">{t(`jobs.legend.${kind}`)}</Typography>
        </Stack>
      ))}
    </Stack>
  )
}

interface JobsCalendarProps extends CalendarTabProps {
  /** Shown at the left of the date picker, e.g. the page title. */
  heading?: ReactNode
  onSelectedDateChange: (dateIso: string) => void
  /** Opens on this tab and disables the other one: in a dialog only one kind of entry is being worked on. */
  lockedTab?: CalendarTabKey
  /** When given, a view selector (day / week) is offered; without it the calendar is always one day. */
  onViewChange?: (view: CalendarView) => void
  /** When given together with `onTabChange`, the tab is kept by the caller (e.g. remembered); otherwise it is local. */
  tab?: CalendarTabKey
  onTabChange?: (tab: CalendarTabKey) => void
  /** The date bar and the view switch go into the app bar (the screen's own page); in a dialog they stay above the calendar. */
  inAppBar?: boolean
}

/** The calendar shared by the Jobs screen and the dialogs opened from a work order: date, tabs and content. */
export function JobsCalendar({
  heading,
  selectedDate,
  onSelectedDateChange,
  lockedTab,
  view = 'day',
  onViewChange,
  tab: controlledTab,
  onTabChange,
  inAppBar = false,
  ...tabProps
}: JobsCalendarProps) {
  const { t } = useTranslation()
  const now = useShopNow()
  // The tabs draw their filter into this slot (they own the filter's data and choice): in the app bar, or under the tab headers.
  const [filterSlot, setFilterSlot] = useState<HTMLElement | null>(null)
  const [localTab, setLocalTab] = useState<CalendarTabKey>(lockedTab ?? 'technicians')
  const tab = lockedTab ?? controlledTab ?? localTab
  const setTab = onTabChange ?? setLocalTab
  const isWeek = view === 'week'
  // The filter is the Jobs screen's own (free mode): in the dialogs opened from an order or an appointment it stays out,
  // so a choice remembered from the screen can't hide the row that work is being booked on.
  const hasFilter = (tabProps.mode ?? FREE_MODE).kind === 'free'
  const roomForFilterInAppBar = useMediaQuery(`(min-width:${APP_BAR_FILTER_MIN_WIDTH}px)`)
  const filterInAppBar = hasFilter && inAppBar && roomForFilterInAppBar

  const todayIso = now.toISODate()!

  // The arrows step by what the view shows: a day, or a week.
  function handleStep(direction: -1 | 1) {
    const step = isWeek ? { weeks: direction } : { days: direction }
    onSelectedDateChange(DateTime.fromISO(selectedDate, { zone: 'utc' }).plus(step).toISODate()!)
  }

  const navigation = (
    <Stack direction="row" sx={{ alignItems: 'center', flexWrap: inAppBar ? 'nowrap' : 'wrap', columnGap: 2, rowGap: 1 }}>
      {!inAppBar && heading}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <IconButton onClick={() => handleStep(-1)} aria-label={t(isWeek ? 'jobs.view.prevWeekAria' : 'jobs.view.prevDayAria')}>
          <ChevronLeftIcon />
        </IconButton>
        <IconButton onClick={() => handleStep(1)} aria-label={t(isWeek ? 'jobs.view.nextWeekAria' : 'jobs.view.nextDayAria')}>
          <ChevronRightIcon />
        </IconButton>
      </Stack>
      <Button variant="outlined" onClick={() => onSelectedDateChange(todayIso)}>
        {t('jobs.view.today')}
      </Button>
      {/* The same button in both views, one width: the week view shows the range of the week the chosen day is in, and picking
          a day moves to its week. The day stays the chosen one when the view is switched back. */}
      <DateNavButton
        value={DateTime.fromISO(selectedDate, { zone: 'utc' })}
        onChange={(value) => onSelectedDateChange(value.toISODate()!)}
        ariaLabel={t(isWeek ? 'jobs.view.pickWeekAria' : 'jobs.view.pickDateAria')}
        label={isWeek ? formatWeekRangeCompact(mondayOfWeek(DateTime.fromISO(selectedDate)).toISODate()!) : undefined}
      />
    </Stack>
  )

  // A segmented choice between two views, not two actions: the chosen one is tinted.
  const viewSwitch = onViewChange && (
    <ToggleButtonGroup
      exclusive
      value={view}
      // Clicking the chosen view reports null: it stays as it is.
      onChange={(_event, value: CalendarView | null) => {
        if (value) {
          onViewChange(value)
        }
      }}
      aria-label={t('jobs.view.label')}
    >
      {CALENDAR_VIEWS.map((option) => (
        <ToggleButton key={option} value={option} sx={{ px: 2 }}>
          {t(`jobs.view.${option}`)}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )

  return (
    <Stack spacing={3}>
      {inAppBar ? (
        <>
          <AppBarActions placement="start">{navigation}</AppBarActions>
          {/* The tabs own the filter's data and choice, and draw it into this slot: at the left of the view switch. */}
          <AppBarActions>
            <Stack direction="row" sx={{ alignItems: 'center', columnGap: filterInAppBar ? 4 : 0 }}>
              {filterInAppBar && <Box ref={setFilterSlot} sx={{ display: 'flex' }} />}
              {viewSwitch}
            </Stack>
          </AppBarActions>
        </>
      ) : (
        // The same bar as the appointments week: steps, "Today" and the period; the view choice sits apart, at the right.
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 2 }}>
          {navigation}
          {viewSwitch}
        </Stack>
      )}

      {/* The underline runs the whole width of the bar, with the legend at its end. */}
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'center', justifyContent: 'space-between', borderBottom: 1, borderColor: 'divider' }}
      >
        <Tabs value={tab} onChange={(_event, value: CalendarTabKey) => setTab(value)} sx={{ borderBottom: 'none', mb: '-1px' }}>
          <Tab
            icon={<PersonOutlinedIcon fontSize="small" />}
            iconPosition="start"
            label={t('jobs.tabs.technicians')}
            value="technicians"
            disabled={lockedTab !== undefined && lockedTab !== 'technicians'}
          />
          <Tab
            icon={<CarRepairIcon fontSize="small" />}
            iconPosition="start"
            label={t('jobs.tabs.serviceBays')}
            value="serviceBays"
            disabled={lockedTab !== undefined && lockedTab !== 'serviceBays'}
          />
        </Tabs>
        <CalendarLegend />
      </Stack>

      {/* With no room in the app bar (a dialog, or a narrow window) the filter sits under the tabs, above the grid. */}
      {hasFilter && !filterInAppBar && <Box ref={setFilterSlot} sx={{ display: 'flex', mb: -1 }} />}

      {/* The arrow of an overtime card that goes on past the edge jumps to the day the work ends (or started). */}
      <EntryNavigationContext.Provider value={onSelectedDateChange}>
        {tab === 'technicians' && (
          <TechniciansTab
            selectedDate={selectedDate}
            view={view}
            filterSlot={hasFilter ? filterSlot : null}
            onSelectedDateChange={onSelectedDateChange}
            {...tabProps}
          />
        )}
        {tab === 'serviceBays' && (
          <ServiceBaysCalendarTab
            selectedDate={selectedDate}
            view={view}
            filterSlot={hasFilter ? filterSlot : null}
            onSelectedDateChange={onSelectedDateChange}
            {...tabProps}
          />
        )}
      </EntryNavigationContext.Provider>
    </Stack>
  )
}
