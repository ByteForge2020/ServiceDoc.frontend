import { useState, type FormEvent } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { DaySchedule } from '../../../../api/appointmentSettingsApi'
import { FormSelect } from '../../../../components/form/FormSelect'
import { EmailField } from '../../../../components/form/EmailField'
import { FIELD_LIMITS } from '../../../../utils/fieldLimits'
import { FormTextField } from '../../../../components/form/FormTextField'
import type { Role } from '../types'
import type { EmployeeScheduleFormState } from '../scheduleForm'
import { EmployeeScheduleSection } from './EmployeeScheduleSection'

export interface TeamMemberFormState {
  firstName: string
  lastName: string
  email: string
  role: Role | ''
  password: string
}

interface TeamMemberFormLayoutProps {
  title: string
  onBack: () => void
  value: TeamMemberFormState
  onChange: (value: TeamMemberFormState) => void
  emailError: boolean
  emailErrorMessage: string
  passwordHelperText?: string
  passwordRequired: boolean
  /** The «Расписание» tab: the employee's working hours. */
  schedule: EmployeeScheduleFormState
  onScheduleChange: (value: EmployeeScheduleFormState) => void
  /** The location's working hours (undefined while they load). */
  shopSchedule: DaySchedule[] | undefined
  /** The employee's own days are wrong: the tab says so (the page keeps saving off). */
  scheduleInvalid: boolean
  onSubmit: (event: FormEvent) => void
  onCancel: () => void
  saving: boolean
  saveLabel: string
  canSave: boolean
  /** False while nothing was changed since the form opened: there is nothing to save yet. */
  isDirty?: boolean
}

export function TeamMemberFormLayout({
  title,
  onBack,
  value,
  onChange,
  emailError,
  emailErrorMessage,
  passwordHelperText,
  passwordRequired,
  schedule,
  onScheduleChange,
  shopSchedule,
  scheduleInvalid,
  onSubmit,
  onCancel,
  saving,
  saveLabel,
  canSave,
  isDirty = true,
}: TeamMemberFormLayoutProps) {
  const { t } = useTranslation()
  const [tab, setTab] = useState<'general' | 'schedule'>('general')

  const roleOptions: { value: Role; label: string }[] = [
    { value: 'Administrator', label: t('teamMemberForm.roles.administrator') },
    { value: 'Technician', label: t('teamMemberForm.roles.technician') },
    { value: 'Owner', label: t('teamMemberForm.roles.owner') },
  ]

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <IconButton onClick={onBack} aria-label={t('teamMemberForm.backAria')}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h2" component="h1">
          {title}
        </Typography>
      </Stack>

      <Tabs value={tab} onChange={(_event, newValue: 'general' | 'schedule') => setTab(newValue)}>
        <Tab label={t('teamMemberForm.tabs.general')} value="general" />
        <Tab
          label={t('teamMemberForm.tabs.schedule')}
          value="schedule"
          icon={scheduleInvalid ? <ErrorOutlineOutlinedIcon fontSize="small" color="error" /> : undefined}
          iconPosition="end"
        />
      </Tabs>

      <Box component="form" onSubmit={onSubmit} noValidate>
        <Stack spacing={3}>
          {tab === 'schedule' && (
            <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
              <EmployeeScheduleSection value={schedule} onChange={onScheduleChange} shopSchedule={shopSchedule} />
            </Paper>
          )}

          {tab === 'general' && (
            <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
              <Stack spacing={2} sx={{ maxWidth: 480 }}>
                <FormTextField
                  label={t('teamMemberForm.firstName')}
                  value={value.firstName}
                  onChange={(event) => onChange({ ...value, firstName: event.target.value })}
                  slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.personName } }}
                  required
                />

                <FormTextField
                  label={t('teamMemberForm.lastName')}
                  value={value.lastName}
                  onChange={(event) => onChange({ ...value, lastName: event.target.value })}
                  slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.personName } }}
                  required
                />

                <EmailField
                  label={t('teamMemberForm.email')}
                  value={value.email}
                  onChange={(event) => onChange({ ...value, email: event.target.value })}
                  slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.email } }}
                  error={emailError}
                  helperText={emailError ? emailErrorMessage : undefined}
                  required
                />

                <FormSelect
                  label={t('teamMemberForm.role')}
                  placeholder={t('teamMemberForm.selectRole')}
                  value={value.role}
                  onChange={(role) => onChange({ ...value, role })}
                  options={roleOptions}
                  required
                />

                <FormTextField
                  label={t('teamMemberForm.password')}
                  type="password"
                  autoComplete="new-password"
                  value={value.password}
                  onChange={(event) => onChange({ ...value, password: event.target.value })}
                  slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.password } }}
                  helperText={passwordHelperText}
                  required={passwordRequired}
                />
              </Stack>
            </Paper>
          )}

          <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
            <Button variant="outlined" onClick={onCancel} disabled={saving}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="contained" loading={saving} disabled={!canSave || !isDirty}>
              {saveLabel}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Stack>
  )
}
