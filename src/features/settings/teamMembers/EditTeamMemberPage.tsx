import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { AxiosError } from 'axios'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { useUnsavedChangesGuard } from '../../../app/unsavedChanges/useUnsavedChangesGuard'
import { resolveSubdomain } from '../../auth/subdomain'
import { useAppointmentSettingsQuery } from '../appointments/queries'
import { TeamMemberFormLayout } from './components/TeamMemberFormLayout'
import { useTeamMemberQuery, useUpdateTeamMemberMutation } from './queries'
import {
  DEFAULT_EMPLOYEE_SCHEDULE,
  buildEmployeeScheduleInput,
  isEmployeeScheduleInvalid,
  scheduleToFormState,
} from './scheduleForm'
import { useEmployeeScheduleQuery, useUpdateEmployeeScheduleMutation } from './scheduleQueries'
import { EMPTY_TEAM_MEMBER, buildUpdateTeamMemberPayload, teamMemberToFormState } from './teamMemberForm'
import { TEAM_MEMBERS_PATH } from '../../directories/DirectoriesPage'
import { isValidEmail } from '../../../utils/email'

const subdomainName = resolveSubdomain()

export function EditTeamMemberPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toasters = useToasters()
  const { data: teamMember, isPending: isLoading } = useTeamMemberQuery(id)
  const { data: employeeSchedule, isError: isScheduleError } = useEmployeeScheduleQuery(id)
  const { data: settings } = useAppointmentSettingsQuery()
  const mutation = useUpdateTeamMemberMutation(id ?? '')
  const scheduleMutation = useUpdateEmployeeScheduleMutation()

  const [value, setValue] = useState(EMPTY_TEAM_MEMBER)
  const [schedule, setSchedule] = useState(DEFAULT_EMPLOYEE_SCHEDULE)
  const [emailConflict, setEmailConflict] = useState(false)
  const [initializedId, setInitializedId] = useState<string | undefined>(undefined)
  // What the form held when it was filled from the employee, to tell whether anything was changed since.
  const [savedState, setSavedState] = useState<string | undefined>(undefined)
  const initialized = initializedId === teamMember?.id

  // Adopt what was loaded once, then the form owns the values. An employee whose schedule can't be read starts on the
  // location's hours (the default), so the rest of the form is still usable.
  if (teamMember && (employeeSchedule || isScheduleError) && !initialized) {
    const initialValue = teamMemberToFormState(teamMember)
    const initialSchedule = employeeSchedule ? scheduleToFormState(employeeSchedule) : DEFAULT_EMPLOYEE_SCHEDULE

    setInitializedId(teamMember.id)
    setSavedState(JSON.stringify({ value: initialValue, schedule: initialSchedule }))
    setValue(initialValue)
    setSchedule(initialSchedule)
  }

  const isDirty = initialized && JSON.stringify({ value, schedule }) !== savedState
  const { allowLeaving } = useUnsavedChangesGuard(isDirty)

  const scheduleInvalid = isEmployeeScheduleInvalid(schedule)
  const saving = mutation.isPending || scheduleMutation.isPending

  const canSave =
    value.firstName.trim().length > 0 &&
    value.lastName.trim().length > 0 &&
    value.email.trim().length > 0 &&
    isValidEmail(value.email) &&
    value.role !== '' &&
    (value.password.trim().length === 0 || value.password.trim().length >= 8) &&
    !!subdomainName &&
    !scheduleInvalid &&
    !saving

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave || !subdomainName || !id) {
      return
    }

    setEmailConflict(false)

    try {
      await mutation.mutateAsync(buildUpdateTeamMemberPayload(value, subdomainName))
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        setEmailConflict(true)
        toasters.error(t('teamMemberForm.emailConflict'))
        return
      }
      toasters.error(extractErrorMessage(error, t('teamMemberForm.updateError')))
      return
    }

    try {
      await scheduleMutation.mutateAsync({ userId: id, input: buildEmployeeScheduleInput(schedule, settings?.schedule) })
    } catch (error) {
      // The employee is saved; only the schedule is not, so the form stays for another try.
      toasters.error(extractErrorMessage(error, t('teamMemberForm.schedule.saveError')))
      return
    }

    toasters.success(t('teamMemberForm.updateSuccess'))
    allowLeaving()
    navigate(TEAM_MEMBERS_PATH, { replace: true })
  }

  if (isLoading || !initialized) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <TeamMemberFormLayout
      title={t('teamMemberForm.editTitle')}
      onBack={() => navigate(TEAM_MEMBERS_PATH)}
      onCancel={() => navigate(TEAM_MEMBERS_PATH)}
      value={value}
      onChange={(next) => {
        setValue(next)
        setEmailConflict(false)
      }}
      emailError={emailConflict}
      emailErrorMessage={t('teamMemberForm.emailConflict')}
      passwordHelperText={t('teamMemberForm.passwordHelperEdit')}
      passwordRequired={false}
      schedule={schedule}
      onScheduleChange={setSchedule}
      shopSchedule={settings?.schedule}
      scheduleInvalid={scheduleInvalid}
      onSubmit={handleSubmit}
      saving={saving}
      saveLabel={t('teamMemberForm.saveLabel')}
      canSave={canSave}
      isDirty={isDirty}
    />
  )
}
