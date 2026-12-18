import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useConfirmedClose } from '../../../app/unsavedChanges/useUnsavedChangesGuard'
import { FormMultiSelect } from '../../../components/form/FormMultiSelect'
import { FormSelect } from '../../../components/form/FormSelect'
import { useAppointmentQuery } from '../../appointments/queries'
import { useStartInClosedTime } from '../useStartInClosedTime'
import { useTechnicianSchedules } from '../useTechnicianSchedules'
import { useEstimateMasterListItemsQuery } from '../../workOrders/estimateMasterListQueries'
import { useWorkOrderQuery } from '../../workOrders/queries'
import type { SlotParent, SlotParentKind } from '../slotParent'
import type { LinkedResourceField, ResourceField } from '../useResourceField'
import { JobDescriptionsField, type JobDescriptionDraft } from './JobDescriptionsField'
import { ParentPicker } from './ParentPicker'
import { BayOvertimeInfo } from './BayOvertimeInfo'
import { SlotScheduleFields } from './SlotScheduleFields'

/** A description as the form hands it over: `sourceId` is the order's service or the appointment's reason it was picked from. */
export interface SlotFormDescription {
  id: string | null
  sourceId: string | null
  name: string
}

export interface SlotFormValues {
  /** The work order or the appointment the time is booked for: its kind decides what is created. */
  parent: SlotParent
  /** The employee (jobs) or the service bay (bookings) the time is booked for. */
  resourceId: string
  scheduledTime: string
  scheduledDurationMinutes: number
  descriptions: SlotFormDescription[]
  /** What is linked to it: the service bay a job also books (none or one), or the employees a booking also gives a job to. */
  linkedIds: string[]
  /** The job is overtime: counted straight through, without the closed time. Always false for a bay booking. */
  isOvertime: boolean
}

interface SlotFormModalProps {
  open: boolean
  title: string
  /** The work order or appointment known in advance (e.g. the calendar was opened from it, or it is being edited). */
  initialParent: SlotParent | null
  /** The parent can't be changed (it is shown as fixed text). */
  lockParent?: boolean
  /** An existing job or booking is edited: it stays a work order's or an appointment's, so only that kind is offered. */
  onlyParentKind?: SlotParentKind
  /** An existing job or booking is edited: Save waits until something is changed. */
  existing?: boolean
  /** What the time is booked for (an employee, or a service bay) and the choices; it is picked in the form. */
  resource: ResourceField
  /** Preselected, e.g. the row that was clicked; null leaves the choice to the user. */
  initialResourceId: string | null
  /** The optional second resource, saved together with the first one for the same time. */
  linked: LinkedResourceField
  /** What is already linked (when editing). While anything is, the parent can't be changed: the server keeps them together. */
  initialLinkedIds?: string[]
  /** The descriptions already on it (when editing). */
  initialDescriptions?: SlotFormDescription[]
  /** Whether the form has the descriptions of the work: a job has them, a bay booking has none (the jobs of its slot do). */
  withDescriptions?: boolean
  /** Whether the form has the "overtime" checkbox: only the technicians' job popups do, a bay booking never. */
  allowOvertime?: boolean
  /** Whether the job being edited is overtime. */
  initialIsOvertime?: boolean
  /** The bay booking being edited follows the overtime jobs of its slot: its end is counted on the clock and the form says so. */
  followsOvertime?: boolean
  initialDateIso: string
  initialMinutes: number
  initialDurationMinutes: number
  isSaving: boolean
  onClose: () => void
  onSave: (values: SlotFormValues) => void
}

const NO_LINKED_IDS: string[] = []
const NO_DESCRIPTIONS: SlotFormDescription[] = []

/**
 * The form for booking an employee's or a service bay's time, for a work order or for an appointment, to add one or
 * to edit one: a single form for every kind of job and booking, the picked parent decides which is created. What can
 * be picked as a description follows the parent: the order's services, or the appointment's reasons.
 */
export function SlotFormModal({
  open,
  title,
  initialParent,
  lockParent = false,
  onlyParentKind,
  existing = false,
  resource,
  initialResourceId,
  linked,
  initialLinkedIds = NO_LINKED_IDS,
  initialDescriptions: initialDescriptionsProp,
  withDescriptions = true,
  allowOvertime = false,
  initialIsOvertime = false,
  followsOvertime = false,
  initialDateIso,
  initialMinutes,
  initialDurationMinutes,
  isSaving,
  onClose,
  onSave,
}: SlotFormModalProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()

  // Descriptions are only handed over when editing: a new job's duration may follow them, an edited one's never changes by itself.
  const initialDescriptions = initialDescriptionsProp ?? NO_DESCRIPTIONS
  const isEditing = initialDescriptionsProp !== undefined

  const [parent, setParent] = useState<SlotParent | null>(initialParent)
  const [resourceId, setResourceId] = useState<string>(initialResourceId ?? '')
  const [linkedIds, setLinkedIds] = useState<string[]>(initialLinkedIds)
  const [startDate, setStartDate] = useState<DateTime>(DateTime.fromISO(initialDateIso, { zone }))
  const [startMinutes, setStartMinutes] = useState<number>(initialMinutes)
  const [durationMinutes, setDurationMinutes] = useState<number>(initialDurationMinutes)
  const [isOvertime, setIsOvertime] = useState<boolean>(allowOvertime && initialIsOvertime)
  // Until the user sets the duration themselves, a new job's follows the hours of the services picked for it.
  const [durationTouched, setDurationTouched] = useState(isEditing)
  // The draft's `estimateItemId` carries the id of what the description was picked from (the order's service, or the
  // appointment's reason): the field only needs an opaque id to tell the picked options apart.
  const [descriptions, setDescriptions] = useState<JobDescriptionDraft[]>(() =>
    initialDescriptions.map((description) => ({
      key: description.id ?? crypto.randomUUID(),
      id: description.id,
      estimateItemId: description.sourceId,
      name: description.name,
    })),
  )

  const { data: order } = useWorkOrderQuery(parent?.kind === 'order' ? parent.id : undefined)
  // A job's resource is a technician: its end is counted by their working hours (a booking's bay: the location's).
  const technicianSchedules = useTechnicianSchedules()

  const { data: appointment } = useAppointmentQuery(parent?.kind === 'appointment' ? parent.id : undefined)
  const { data: catalogItems } = useEstimateMasterListItemsQuery(
    withDescriptions && !isEditing && parent?.kind === 'appointment',
  )

  const sourceOptions = useMemo(
    () =>
      parent?.kind === 'appointment'
        ? (appointment?.reasons ?? []).map((reason) => ({ id: reason.id, name: reason.name }))
        : (order?.estimateItems ?? []).map((item) => ({ id: item.id, name: item.name })),
    [parent?.kind, order, appointment],
  )

  // The hours of what can be picked, by the id the picked description carries: the order's items, or the reasons' catalog items.
  const hoursBySourceId = useMemo(() => {
    const items =
      parent?.kind === 'appointment'
        ? (catalogItems ?? []).map((item) => ({ id: item.id, hours: item.hours }))
        : (order?.estimateItems ?? []).map((item) => ({ id: item.id, hours: item.hours }))

    return new Map(items.filter((item) => item.hours !== null && item.hours > 0).map((item) => [item.id, item.hours as number]))
  }, [parent?.kind, order, catalogItems])

  // The sum of the picked services' hours, in quarters of an hour (as the duration is picked); null when they have none.
  function suggestedMinutes(list: JobDescriptionDraft[]): number | null {
    const hours = list.reduce(
      (sum, description) => sum + (description.estimateItemId ? (hoursBySourceId.get(description.estimateItemId) ?? 0) : 0),
      0,
    )

    return hours > 0 ? Math.ceil((hours * 60) / 15) * 15 : null
  }

  function handleDescriptionsChange(next: JobDescriptionDraft[]) {
    setDescriptions(next)

    if (withDescriptions && !durationTouched) {
      const minutes = suggestedMinutes(next)
      setDurationMinutes(minutes ?? initialDurationMinutes)
    }
  }

  function handleDurationChange(minutes: number) {
    setDurationTouched(true)
    setDurationMinutes(minutes)
  }

  // What was linked when the form opened can't move to another work order or appointment: the server keeps them together.
  const linkedAtStart = initialLinkedIds.length > 0
  const parentLocked = lockParent || linkedAtStart
  const hasRemovedLinked = initialLinkedIds.some((id) => !linkedIds.includes(id))

  // The same hours the schedule fields count the end by: the employee's of a job, else the location's.
  const scheduleHours = linked.multiple ? undefined : technicianSchedules?.get(resourceId)
  const countsOnClock = (allowOvertime && isOvertime) || followsOvertime
  const startsInClosedTime = useStartInClosedTime(startDate, startMinutes, scheduleHours, countsOnClock)

  // The form is compared with how it opened: what the form fills in by itself on opening is not an edit.
  const formKey = JSON.stringify({
    parent: parent && { kind: parent.kind, id: parent.id },
    resourceId,
    linkedIds,
    date: startDate.toISODate(),
    startMinutes,
    durationMinutes,
    isOvertime,
    descriptions: descriptions.map(({ id, estimateItemId, name }) => ({ id, estimateItemId, name })),
  })
  const [openedKey] = useState(formKey)
  const isDirty = formKey !== openedKey
  const requestClose = useConfirmedClose(isDirty, onClose)

  // An empty list of descriptions is valid.
  const canSave = !!parent && resourceId !== '' && startDate.isValid && durationMinutes > 0 && !startsInClosedTime

  // Services and reasons belong to one parent, so they are dropped when it changes; custom descriptions stay.
  function dropPickedDescriptions() {
    handleDescriptionsChange(descriptions.filter((description) => description.estimateItemId === null))
  }

  function handleSelectParent(newParent: SlotParent) {
    setParent(newParent)
    dropPickedDescriptions()
  }

  function handleChangeParent() {
    setParent(null)
    dropPickedDescriptions()
  }

  function handleSave() {
    if (!canSave || !parent) {
      return
    }

    const scheduledTime = startDate
      .set({ hour: Math.floor(startMinutes / 60), minute: startMinutes % 60, second: 0, millisecond: 0 })
      .toUTC()
      .toISO()!

    onSave({
      parent,
      resourceId,
      scheduledTime,
      scheduledDurationMinutes: durationMinutes,
      descriptions: descriptions.map(({ id, estimateItemId, name }) => ({ id, sourceId: estimateItemId, name })),
      linkedIds,
      isOvertime: allowOvertime && isOvertime,
    })
  }

  const descriptionPlaceholder = !parent
    ? t('slotForm.selectParentFirst')
    : parent.kind === 'appointment'
      ? t('appointmentSlots.form.addDescriptionPlaceholder')
      : t('jobs.addJobModal.addDescriptionPlaceholder')

  const linkedKind = linked.multiple ? 'technicians' : 'bay'
  const linkedNote = hasRemovedLinked
    ? { text: t(`slotForm.linked.${linkedKind}Removed`), color: 'warning.dark' }
    : linked.multiple && linkedIds.length > 0
      ? { text: t('slotForm.linked.techniciansHint'), color: 'text.secondary' }
      : null

  return (
    <Dialog
      open={open}
      onClose={requestClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      slotProps={{ paper: { sx: { borderRadius: '12px' } } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title}
        <IconButton onClick={requestClose} size="small" aria-label={t('common.close')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Stack spacing={1}>
            <ParentPicker
              selectedParent={parent}
              locked={parentLocked}
              onlyKind={onlyParentKind}
              onSelect={handleSelectParent}
              onChange={handleChangeParent}
            />
            {linkedAtStart && !lockParent && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('slotForm.parentLockedByLink')}
              </Typography>
            )}
          </Stack>

          {/* The resource and what is linked to it share a row, as the date and the time below do. */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, alignItems: 'start' }}>
            <FormSelect
              label={resource.label}
              placeholder={resource.placeholder}
              // The options may still be loading; the chosen id is kept meanwhile.
              value={resource.options.some((option) => option.value === resourceId) ? resourceId : ''}
              onChange={setResourceId}
              options={resource.options}
              required
            />
            <Box sx={{ position: 'relative', minWidth: 0 }}>
              {linked.multiple ? (
                <FormMultiSelect
                  label={linked.label}
                  placeholder={linked.placeholder}
                  values={linkedIds}
                  onChange={setLinkedIds}
                  options={linked.options}
                />
              ) : (
                <FormSelect
                  label={linked.label}
                  placeholder={linked.placeholder}
                  // The options may still be loading; the chosen id is kept meanwhile.
                  value={linked.options.some((option) => option.value === linkedIds[0]) ? linkedIds[0] : ''}
                  onChange={(value) => setLinkedIds(value === '' ? [] : [value])}
                  options={linked.options}
                  // The cross takes the bay off again.
                  clearable
                />
              )}
              {/* Under its field, drawn in the gap before the next row (one short line), so that it appearing does not push the
                  fields below it down. The warning wins over the hint. */}
              {linkedNote && (
                <Typography
                  variant="caption"
                  noWrap
                  sx={{ position: 'absolute', top: '100%', left: 0, right: 0, mt: 0.5, color: linkedNote.color }}
                >
                  {linkedNote.text}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <SlotScheduleFields
              startDate={startDate}
              startMinutes={startMinutes}
              durationMinutes={durationMinutes}
              schedule={scheduleHours}
              overtime={countsOnClock}
              overtimeHint={allowOvertime}
              endNote={followsOvertime ? <BayOvertimeInfo hasLinked={linkedIds.length > 0} /> : undefined}
              employees={
                linked.multiple
                  ? linkedIds.map((id) => ({
                      name: linked.options.find((option) => option.value === id)?.label ?? '',
                      schedule: technicianSchedules?.get(id),
                    }))
                  : undefined
              }
              onStartDateChange={setStartDate}
              onStartMinutesChange={setStartMinutes}
              onDurationMinutesChange={handleDurationChange}
            />
            {allowOvertime && (
              <Box sx={{ mt: -1 }}>
                <FormControlLabel
                  control={
                    <Checkbox size="small" checked={isOvertime} onChange={(event) => setIsOvertime(event.target.checked)} />
                  }
                  label={t('overtime.label')}
                />
              </Box>
            )}
          </Box>

          {withDescriptions && (
            <JobDescriptionsField
              services={sourceOptions}
              descriptions={descriptions}
              onChange={handleDescriptionsChange}
              disabled={!parent}
              placeholder={descriptionPlaceholder}
              noServicesText={parent?.kind === 'appointment' ? t('appointmentSlots.form.noReasonsLeft') : undefined}
            />
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={requestClose}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={!canSave || (existing && !isDirty)} loading={isSaving}>
          {t('jobs.addJobModal.save')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
