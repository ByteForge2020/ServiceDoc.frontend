import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useSlotDeleteConfirm } from '../useSlotDeleteConfirm'
import { useOvertimeDropConfirm } from '../useOvertimeDropConfirm'
import { useSlotMoveConfirm } from '../useSlotMoveConfirm'
import { useTechnicianSchedules } from '../useTechnicianSchedules'
import { useToasters } from '../../../app/toasters/useToasters'
import { EditAppointmentJobModal } from '../../appointmentSlots/components/EditAppointmentJobModal'
import {
  useAppointmentJobsQuery,
  useDeleteAppointmentJobMutation,
  useRescheduleAppointmentJobMutation,
} from '../../appointmentSlots/queries'
import { appointmentJobToCalendarEntry, type AppointmentJob } from '../../appointmentSlots/types'
import { useTeamMembersQuery } from '../../settings/teamMembers/queries'
import { useDeleteJobMutation, useJobsQuery, useRescheduleJobMutation } from '../queries'
import { slotErrorMessage } from '../slotErrorMessage'
import { useCalendarPreferencesStore } from '../calendarPreferencesStore'
import { appointmentParent, orderParent } from '../slotParent'
import { technicianDisplayName } from '../technicianUtils'
import { useCalendarRange } from '../useCalendarRange'
import { useTimelineWindow } from '../useTimelineWindow'
import { useFocusedEntryCheck } from '../useFocusedEntryCheck'
import {
  FREE_MODE,
  jobToCalendarEntry,
  type CalendarEntry,
  type CalendarTabProps,
  type Job,
} from '../types'
import { AddJobModal } from './AddJobModal'
import { EditJobModal } from './EditJobModal'
import { ResourceCalendar } from './ResourceCalendar'
import type { CalendarAddAction } from './ResourceGrid'
import { MultiSelectFilter } from '../../../components/MultiSelectFilter'
import { ResourceWeekGrid } from './ResourceWeekGrid'

interface AddJobRequest {
  /** Null when the click wasn't on a technician's row (the week view): it is chosen in the form. */
  technicianId: string | null
  dateIso: string
  minutes: number
  /** The click was on time the technician doesn't work: the job is offered as overtime. */
  inClosedTime: boolean
}

/** The technicians calendar: one row per technician; work orders' jobs and appointments' jobs as entries. */
export function TechniciansTab({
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
  const confirmSlotMove = useSlotMoveConfirm('job')
  const confirmOvertimeDrop = useOvertimeDropConfirm()
  const [addJobRequest, setAddJobRequest] = useState<AddJobRequest | null>(null)
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [editingAppointmentJob, setEditingAppointmentJob] = useState<AppointmentJob | null>(null)
  // The week view shows every technician together unless some are picked; the pick is remembered.
  const storedFilterIds = useCalendarPreferencesStore((state) => state.technicianFilterIds)
  const setFilterIds = useCalendarPreferencesStore((state) => state.setTechnicianFilterIds)
  const deleteJobMutation = useDeleteJobMutation()
  const rescheduleJobMutation = useRescheduleJobMutation()
  const deleteAppointmentJobMutation = useDeleteAppointmentJobMutation()
  const rescheduleAppointmentJobMutation = useRescheduleAppointmentJobMutation()

  // The week view fetches its week; the day view fetches the days its timeline shows, and a few around them.
  const weekRange = useCalendarRange(selectedDate, view)
  const timeline = useTimelineWindow(selectedDate)
  const { weekStart } = weekRange
  const { from, to } = view === 'week' ? weekRange : timeline
  // Each technician has working hours of their own (or follow the location's): their row is drawn from them.
  const rowSchedules = useTechnicianSchedules()

  const { data: technicians, isPending: isTechniciansPending } = useTeamMembersQuery()
  const { data: jobs, isPending: isJobsPending, isPlaceholderData: isJobsPlaceholder } = useJobsQuery(from, to)
  const {
    data: appointmentJobs,
    isPending: isAppointmentJobsPending,
    isPlaceholderData: isAppointmentJobsPlaceholder,
  } = useAppointmentJobsQuery(from, to)

  const rows = useMemo(
    () => (technicians ?? []).map((member) => ({ id: member.id, name: technicianDisplayName(member) })),
    [technicians],
  )
  const entries = useMemo(
    () => [...(jobs ?? []).map(jobToCalendarEntry), ...(appointmentJobs ?? []).map(appointmentJobToCalendarEntry)],
    [jobs, appointmentJobs],
  )
  // A remembered technician may be gone since: only those still on the team count, so the week can't end up empty.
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

  const isPending = isTechniciansPending || isJobsPending || isAppointmentJobsPending

  useFocusedEntryCheck(
    mode,
    !isPending && !isJobsPlaceholder && !isAppointmentJobsPlaceholder,
    entries,
    rows,
    onFocusMissing,
  )

  // One way to add: a click on an empty place opens the form, where a work order or an appointment is picked
  // (or it is already known, when the calendar was opened from one).
  const addActions = useMemo<CalendarAddAction[]>(
    () => [
      {
        key: 'add',
        label: t('jobs.addJobPopup.addJob'),
        onSelect: ({ rowId, minutes, dateIso, inClosedTime }) =>
          setAddJobRequest({
            technicianId: rowId,
            dateIso: dateIso ?? selectedDate,
            minutes,
            inClosedTime: inClosedTime ?? false,
          }),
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
      kind: 'job',
      hasLinked: entry.hasLinked,
      otherTechnicianNames: entry.otherTechnicianNames,
      serviceBayName: entry.linkedBayName,
      message: isAppointment
        ? t('appointmentSlots.jobs.deleteConfirmMessage', { number: entry.parentNumber })
        : t('jobs.jobCard.deleteConfirmMessage', { orderNumber: entry.parentNumber }),
      confirmLabel: t('jobs.jobCard.deleteJob'),
    })

    if (!choice) {
      return
    }

    const mutation = isAppointment ? deleteAppointmentJobMutation : deleteJobMutation

    mutation.mutate({ id: entry.id, withLinked: choice.withLinked }, {
      onSuccess: () => {
        toasters.success(t('jobs.jobCard.deleteSuccess'))
        onDeleted?.()
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t('jobs.jobCard.deleteError')))
      },
    })
  }

  async function handleMove({ entry, rowId, rowName, scheduledTime }: {
    entry: CalendarEntry
    rowId: string
    rowName: string
    scheduledTime: string
  }) {
    // A short job dropped so that it runs past closing is asked about first: keep it going on tomorrow, or make it overtime.
    const overtimeChoice = await confirmOvertimeDrop(entry, rowId, scheduledTime)

    if (overtimeChoice === 'cancel') {
      return
    }

    // A job in a slot takes its linked slots along; the window says which, and a cancel leaves everything in place.
    const decision = await confirmSlotMove(entry)

    if (!decision.proceed) {
      return
    }

    const mutation = entry.kind === 'appointment' ? rescheduleAppointmentJobMutation : rescheduleJobMutation

    mutation.mutate(
      {
        id: entry.id,
        assignedUserId: rowId,
        assignedUserName: rowName,
        scheduledTime,
        moveLinked: decision.moveLinked,
        // Only sent when the user made it overtime here: absent leaves the job's flag as it is.
        isOvertime: overtimeChoice === 'overtime' ? true : undefined,
      },
      {
        onSuccess: () => {
          toasters.success(t('jobs.dragDrop.rescheduleSuccess'))
        },
        onError: (error) => {
          toasters.error(slotErrorMessage(error, t('jobs.dragDrop.rescheduleError')))
        },
      },
    )
  }

  function handleEdit(entry: CalendarEntry) {
    if (entry.kind === 'appointment') {
      setEditingAppointmentJob(appointmentJobs?.find((job) => job.id === entry.id) ?? null)
    } else {
      setEditingJob(jobs?.find((job) => job.id === entry.id) ?? null)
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
    menuAria: t('jobs.jobCard.menuAria'),
    edit: t('jobs.jobCard.editJob'),
    delete: t('jobs.jobCard.deleteJob'),
  }

  return (
    <>
      {/* The filter belongs to the calendar's top bar, beside the period; this tab owns what it holds and does. */}
      {filterSlot &&
        createPortal(
          <MultiSelectFilter
            ariaLabel={t('jobs.filter.technicians')}
            allLabel={t('jobs.filter.allTechnicians')}
            options={rows}
            selectedIds={filterIds}
            onChange={setFilterIds}
          />,
          filterSlot,
        )}
      {view === 'week' ? (
        <ResourceWeekGrid
          weekStart={weekStart}
          resourceKind="technician"
          allEntries={entries}
          rowSchedules={rowSchedules}
          visibleRows={visibleRows}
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
          resourceKind="technician"
          entries={entries}
          rowSchedules={rowSchedules}
          selectedDate={selectedDate}
          days={timeline.days}
          onSelectedDateChange={onSelectedDateChange}
          allowAddInClosedTime
          mode={mode}
          maxHeight={maxHeight}
          emptyRowsText={t('jobs.noTechnicians')}
          addActions={addActions}
          entryLabels={entryLabels}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onMove={handleMove}
        />
      )}

      {addJobRequest && (
        <AddJobModal
          open
          technicianId={addJobRequest.technicianId}
          dateIso={addJobRequest.dateIso}
          minutes={addJobRequest.minutes}
          startsInClosedTime={addJobRequest.inClosedTime}
          lockedParent={lockedParent}
          onCreated={onCreated}
          onClose={() => setAddJobRequest(null)}
        />
      )}

      {editingJob && (
        <EditJobModal open job={editingJob} onUpdated={onUpdated} onClose={() => setEditingJob(null)} />
      )}

      {editingAppointmentJob && (
        <EditAppointmentJobModal
          open
          job={editingAppointmentJob}
          onUpdated={onUpdated}
          onClose={() => setEditingAppointmentJob(null)}
        />
      )}
    </>
  )
}
