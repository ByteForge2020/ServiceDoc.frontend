import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AxiosError } from 'axios'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { useUnsavedChangesGuard } from '../../../app/unsavedChanges/useUnsavedChangesGuard'
import { resolveSubdomain } from '../../auth/subdomain'
import { useAppointmentSettingsQuery } from '../appointments/queries'
import { TeamMemberFormLayout } from './components/TeamMemberFormLayout'
import { useCreateTeamMemberMutation } from './queries'
import {
  DEFAULT_EMPLOYEE_SCHEDULE,
  buildEmployeeScheduleInput,
  isEmployeeScheduleInvalid,
  type EmployeeScheduleFormState,
} from './scheduleForm'
import { useUpdateEmployeeScheduleMutation } from './scheduleQueries'
import { EMPTY_TEAM_MEMBER, buildCreateTeamMemberPayload } from './teamMemberForm'
import { TEAM_MEMBERS_PATH } from '../../directories/DirectoriesPage'
import { isValidEmail } from '../../../utils/email'

const subdomainName = resolveSubdomain()

// The new employee reaches the service that keeps schedules a moment after they are created there: asking for the
// schedule right away may be answered "not found", so it is asked again a few times.
const SCHEDULE_TRIES = 6
const SCHEDULE_RETRY_DELAY_MS = 500

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds))
}

export function CreateTeamMemberPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const toasters = useToasters()
  const mutation = useCreateTeamMemberMutation()
  const scheduleMutation = useUpdateEmployeeScheduleMutation()
  const { data: settings } = useAppointmentSettingsQuery()

  const [value, setValue] = useState(EMPTY_TEAM_MEMBER)
  const [schedule, setSchedule] = useState<EmployeeScheduleFormState>(DEFAULT_EMPLOYEE_SCHEDULE)
  const [emailConflict, setEmailConflict] = useState(false)
  const [savingSchedule, setSavingSchedule] = useState(false)

  const formKey = JSON.stringify({ value, schedule })
  const [openedKey] = useState(formKey)
  const { allowLeaving } = useUnsavedChangesGuard(formKey !== openedKey)

  const scheduleInvalid = isEmployeeScheduleInvalid(schedule)
  const saving = mutation.isPending || savingSchedule

  const canSave =
    value.firstName.trim().length > 0 &&
    value.lastName.trim().length > 0 &&
    value.email.trim().length > 0 &&
    isValidEmail(value.email) &&
    value.role !== '' &&
    value.password.trim().length >= 8 &&
    !!subdomainName &&
    !scheduleInvalid &&
    !saving

  /** Saves the schedule of the just created employee; false when it could not be saved. */
  async function saveScheduleOfNewEmployee(userId: string): Promise<boolean> {
    const input = buildEmployeeScheduleInput(schedule, settings?.schedule)

    for (let attempt = 1; attempt <= SCHEDULE_TRIES; attempt++) {
      try {
        await scheduleMutation.mutateAsync({ userId, input })
        return true
      } catch (error) {
        const notThereYet = error instanceof AxiosError && error.response?.status === 404

        if (!notThereYet || attempt === SCHEDULE_TRIES) {
          return false
        }

        await wait(SCHEDULE_RETRY_DELAY_MS)
      }
    }

    return false
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave || !subdomainName) {
      return
    }

    setEmailConflict(false)

    let created: { id: string }
    try {
      created = await mutation.mutateAsync(buildCreateTeamMemberPayload(value, subdomainName))
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 409) {
        setEmailConflict(true)
        toasters.error(t('teamMemberForm.emailConflict'))
        return
      }
      toasters.error(extractErrorMessage(error, t('teamMemberForm.createError')))
      return
    }

    toasters.success(t('teamMemberForm.createSuccess'))
    // The employee exists from here on, whichever page the schedule step ends on.
    allowLeaving()

    // On the location's hours there is nothing to send: that is what a new employee has.
    if (schedule.useShopSchedule) {
      navigate(TEAM_MEMBERS_PATH, { replace: true })
      return
    }

    setSavingSchedule(true)
    const saved = await saveScheduleOfNewEmployee(created.id)
    setSavingSchedule(false)

    if (saved) {
      navigate(TEAM_MEMBERS_PATH, { replace: true })
      return
    }

    // The employee exists, so go to their page, where the schedule can be saved again.
    toasters.error(t('teamMemberForm.schedule.createdWithoutSchedule'))
    navigate(`/directories/team-members/${created.id}`, { replace: true })
  }

  return (
    <TeamMemberFormLayout
      title={t('teamMemberForm.newTitle')}
      onBack={() => navigate(TEAM_MEMBERS_PATH)}
      onCancel={() => navigate(TEAM_MEMBERS_PATH)}
      value={value}
      onChange={(next) => {
        setValue(next)
        setEmailConflict(false)
      }}
      emailError={emailConflict}
      emailErrorMessage={t('teamMemberForm.emailConflict')}
      passwordHelperText={t('teamMemberForm.passwordHelperCreate')}
      passwordRequired
      schedule={schedule}
      onScheduleChange={setSchedule}
      shopSchedule={settings?.schedule}
      scheduleInvalid={scheduleInvalid}
      onSubmit={handleSubmit}
      saving={saving}
      saveLabel={t('teamMemberForm.createLabel')}
      canSave={canSave}
    />
  )
}
