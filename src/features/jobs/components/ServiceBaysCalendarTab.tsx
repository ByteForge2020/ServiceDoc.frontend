import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { useSlotDeleteConfirm } from '../useSlotDeleteConfirm'
import { useSlotMoveConfirm } from '../useSlotMoveConfirm'
import { useToasters } from '../../../app/toasters/useToasters'
import { EditAppointmentServiceBayBookingModal } from '../../appointmentSlots/components/EditAppointmentServiceBayBookingModal'
import {
  useAppointmentServiceBayBookingsQuery,
  useDeleteAppointmentServiceBayBookingMutation,
  useRescheduleAppointmentServiceBayBookingMutation,
} from '../../appointmentSlots/queries'
import {
  appointmentBookingToCalendarEntry,
  type AppointmentServiceBayBooking,
} from '../../appointmentSlots/types'
import { useServiceBaysQuery } from '../../settings/serviceBays/queries'
import { AddServiceBayBookingModal } from '../../serviceBayBookings/components/AddServiceBayBookingModal'
import { EditServiceBayBookingModal } from '../../serviceBayBookings/components/EditServiceBayBookingModal'
import {
  useDeleteServiceBayBookingMutation,
  useRescheduleServiceBayBookingMutation,
  useServiceBayBookingsQuery,
} from '../../serviceBayBookings/queries'
import { bookingToCalendarEntry, type ServiceBayBooking } from '../../serviceBayBookings/types'
import { useCalendarPreferencesStore } from '../calendarPreferencesStore'
import { slotErrorMessage } from '../slotErrorMessage'
import { appointmentParent, orderParent } from '../slotParent'
import { useCalendarRange } from '../useCalendarRange'
import { useTimelineWindow } from '../useTimelineWindow'
import { useFocusedEntryCheck } from '../useFocusedEntryCheck'
import { FREE_MODE, type CalendarEntry, type CalendarTabProps } from '../types'
import { ResourceCalendar } from './ResourceCalendar'
import type { CalendarAddAction } from './ResourceGrid'
import { MultiSelectFilter } from '../../../components/MultiSelectFilter'
import { ResourceWeekGrid } from './ResourceWeekGrid'

interface AddBookingRequest {
  /** Null when the click wasn't on a bay's row (the week view): it is chosen in the form. */
  serviceBayId: string | null
  dateIso: string
  minutes: number
}

/** The service bays calendar: one row per bay; work orders' bookings and appointments' bookings as entries. */
export function ServiceBaysCalendarTab({
  selectedDate,
  view = 'day',
  onShiftDate,
  onSelectedDateChange,
  filterSlot,
  mode = FREE_MODE,
  maxHeight,
  onCreated,
  onUpdated,
  onDeleted,
  onFocusMissing,
}: CalendarTabProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const confirmSlotDelete = useSlotDeleteConfirm()
  const confirmSlotMove = useSlotMoveConfirm('booking')
  const [addRequest, setAddRequest] = useState<AddBookingRequest | null>(null)
  const [editingBooking, setEditingBooking] = useState<ServiceBayBooking | null>(null)
  const [editingAppointmentBooking, setEditingAppointmentBooking] = useState<AppointmentServiceBayBooking | null>(null)
  // The week view shows every bay together unless some are picked; the pick is remembered.
  const storedFilterIds = useCalendarPreferencesStore((state) => state.serviceBayFilterIds)
  const setFilterIds = useCalendarPreferencesStore((state) => state.setServiceBayFilterIds)
  const deleteMutation = useDeleteServiceBayBookingMutation()
  const rescheduleMutation = useRescheduleServiceBayBookingMutation()
  const deleteAppointmentMutation = useDeleteAppointmentServiceBayBookingMutation()
  const rescheduleAppointmentMutation = useRescheduleAppointmentServiceBayBookingMutation()

  // The week view fetches its week; the day view fetches the days its timeline shows, and a few around them.
  const weekRange = useCalendarRange(selectedDate, view)
  const timeline = useTimelineWindow(selectedDate)
  const { weekStart } = weekRange
  const { from, to } = view === 'week' ? weekRange : timeline

  const { data: serviceBays, isPending: isServiceBaysPending } = useServiceBaysQuery()
  const {
    data: bookings,
    isPending: isBookingsPending,
    isPlaceholderData: isBookingsPlaceholder,
  } = useServiceBayBookingsQuery(from, to)
  const {
    data: appointmentBookings,
    isPending: isAppointmentBookingsPending,
    isPlaceholderData: isAppointmentBookingsPlaceholder,
  } = useAppointmentServiceBayBookingsQuery(from, to)

  const rows = useMemo(() => serviceBays ?? [], [serviceBays])
  const entries = useMemo(
    () => [
      ...(bookings ?? []).map(bookingToCalendarEntry),
      ...(appointmentBookings ?? []).map(appointmentBookingToCalendarEntry),
    ],
    [bookings, appointmentBookings],
  )
  // A remembered bay may be deleted since: only those that still exist count, so the week can't end up empty.
  const filterIds = useMemo(
    () => storedFilterIds.filter((id) => rows.some((row) => row.id === id)),
    [storedFilterIds, rows],
  )
  const visibleEntries = useMemo(
    () => (filterIds.length === 0 ? entries : entries.filter((entry) => filterIds.includes(entry.rowId))),
    [entries, filterIds],
  )
  // The day view draws only the picked rows (all of them when none is picked); the entries of the others stay in
  // `entries`, so the stretch of the day it draws doesn't change with the filter.
  const visibleRows = useMemo(
    () => (filterIds.length === 0 ? rows : rows.filter((row) => filterIds.includes(row.id))),
    [rows, filterIds],
  )

  const isPending = isServiceBaysPending || isBookingsPending || isAppointmentBookingsPending

  useFocusedEntryCheck(
    mode,
    !isPending && !isBookingsPlaceholder && !isAppointmentBookingsPlaceholder,
    entries,
    rows,
    onFocusMissing,
  )

  // One way to book: a click on an empty place opens the form, where a work order or an appointment is picked
  // (or it is already known, when the calendar was opened from one).
  const addActions = useMemo<CalendarAddAction[]>(
    () => [
      {
        key: 'book',
        label: t('jobs.addBookingPopup.bookServiceBay'),
        onSelect: ({ rowId, minutes, dateIso }) =>
          setAddRequest({ serviceBayId: rowId, dateIso: dateIso ?? selectedDate, minutes }),
      },
    ],
    [selectedDate, t],
  )

  const lockedParent =
    mode.kind === 'addToOrder'
      ? orderParent(mode.order)
      : mode.kind === 'addToAppointment'
        ? appointmentParent(mode.appointment)
        : undefined

  async function handleDelete(entry: CalendarEntry) {
    const isAppointment = entry.kind === 'appointment'

    const choice = await confirmSlotDelete({
      kind: 'booking',
      hasLinked: entry.hasLinked,
      message: isAppointment
        ? t('appointmentSlots.bookings.deleteConfirmMessage', { number: entry.parentNumber })
        : t('serviceBayBookings.deleteConfirmMessage', { orderNumber: entry.parentNumber }),
      confirmLabel: t('serviceBayBookings.delete'),
    })

    if (!choice) {
      return
    }

    const mutation = isAppointment ? deleteAppointmentMutation : deleteMutation

    mutation.mutate({ id: entry.id, withLinked: choice.withLinked }, {
      onSuccess: () => {
        toasters.success(t('serviceBayBookings.deleteSuccess'))
        onDeleted?.()
      },
      onError: (error) => {
        toasters.error(slotErrorMessage(error, t('serviceBayBookings.deleteError')))
      },
    })
  }

  async function handleMove({ entry, rowId, rowName, scheduledTime }: {
    entry: CalendarEntry
    rowId: string
    rowName: string
    scheduledTime: string
  }) {
    // A booking in a slot takes the employees' jobs along; the window says which, and a cancel leaves everything in place.
    const decision = await confirmSlotMove(entry)

    if (!decision.proceed) {
      return
    }

    const mutation = entry.kind === 'appointment' ? rescheduleAppointmentMutation : rescheduleMutation

    mutation.mutate(
      { id: entry.id, serviceBayId: rowId, serviceBayName: rowName, scheduledTime, moveLinked: decision.moveLinked },
      {
        onSuccess: () => {
          toasters.success(t('serviceBayBookings.dragDrop.rescheduleSuccess'))
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('serviceBayBookings.dragDrop.rescheduleError')))
        },
      },
    )
  }

  function handleEdit(entry: CalendarEntry) {
    if (entry.kind === 'appointment') {
      setEditingAppointmentBooking(appointmentBookings?.find((booking) => booking.id === entry.id) ?? null)
    } else {
      setEditingBooking(bookings?.find((booking) => booking.id === entry.id) ?? null)
    }
  }

  if (isPending) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    )
  }

  const entryLabels = {
    menuAria: t('serviceBayBookings.menuAria'),
    edit: t('serviceBayBookings.edit'),
    delete: t('serviceBayBookings.delete'),
  }

  return (
    <>
      {/* The filter belongs to the calendar's top bar, beside the period; this tab owns what it holds and does. */}
      {filterSlot &&
        createPortal(
          <MultiSelectFilter
            ariaLabel={t('jobs.filter.serviceBays')}
            allLabel={t('jobs.filter.allServiceBays')}
            options={rows}
            selectedIds={filterIds}
            onChange={setFilterIds}
          />,
          filterSlot,
        )}
      {view === 'week' ? (
        <ResourceWeekGrid
          weekStart={weekStart}
          resourceKind="serviceBay"
          allEntries={entries}
          entries={visibleEntries}
          defaultRowId={filterIds.length === 1 ? filterIds[0] : null}
          maxHeight={maxHeight}
          addActions={addActions}
          entryLabels={entryLabels}
          onShiftWeek={onShiftDate}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onMove={handleMove}
        />
      ) : (
        <ResourceCalendar
          rows={visibleRows}
          resourceKind="serviceBay"
          entries={entries}
          selectedDate={selectedDate}
          days={timeline.days}
          onSelectedDateChange={onSelectedDateChange}
          mode={mode}
          maxHeight={maxHeight}
          emptyRowsText={t('jobs.noServiceBays')}
          addActions={addActions}
          entryLabels={entryLabels}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onMove={handleMove}
        />
      )}

      {addRequest && (
        <AddServiceBayBookingModal
          open
          serviceBayId={addRequest.serviceBayId}
          dateIso={addRequest.dateIso}
          minutes={addRequest.minutes}
          lockedParent={lockedParent}
          onCreated={onCreated}
          onClose={() => setAddRequest(null)}
        />
      )}

      {editingBooking && (
        <EditServiceBayBookingModal
          open
          booking={editingBooking}
          onUpdated={onUpdated}
          onClose={() => setEditingBooking(null)}
        />
      )}

      {editingAppointmentBooking && (
        <EditAppointmentServiceBayBookingModal
          open
          booking={editingAppointmentBooking}
          onUpdated={onUpdated}
          onClose={() => setEditingAppointmentBooking(null)}
        />
      )}
    </>
  )
}
