import { useId } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { AppDatePicker } from '../../../components/form/AppDatePicker'
import { AppTimeField } from '../../../components/form/AppTimeField'
import { AutoNumberField } from '../../../components/form/AutoNumberField'
import { FormSelect, type FormSelectOption } from '../../../components/form/FormSelect'
import { FormTextField } from '../../../components/form/FormTextField'
import { technicianDisplayName } from '../../jobs/technicianUtils'
import { FIELD_LIMITS } from '../../../utils/fieldLimits'
import { usePhasesQuery } from '../../settings/phases/queries'
import { useTeamMembersQuery } from '../../settings/teamMembers/queries'
import { EMPTY_PROMISED, isPromisedIncomplete, type PromisedFormState } from '../workOrderForm'

interface OrderInformationCardProps {
  /**
   * While an order is being created under automatic numbering: the number it would get now. It is shown in a locked field,
   * since the server assigns the real one on save.
   */
  orderNumberPreview?: string
  /** A saved order's number, in a locked field: it is never edited. */
  orderNumber?: string
  /** Selected phase id; empty means "not chosen yet", which shows (and saves) the shop's "New" phase. */
  phaseId: string
  onPhaseChange: (value: string) => void
  /** The phase saved on the order (edit screen). If it has since been deleted it stays visible but cannot be re-selected. */
  savedPhase?: { id: string; name: string }
  /**
   * Choosing the "Closed Order" phase doesn't change the select: it asks to close the order, which has its own
   * confirmation, instead (the same as the Close button).
   */
  onRequestClose: () => void
  responsibleUserId: string
  onResponsibleChange: (value: string) => void
  promised: PromisedFormState
  onPromisedChange: (value: PromisedFormState) => void
  notes: string
  onNotesChange: (value: string) => void
  /** The surrounding section carries the heading, so none is drawn here. */
  compact?: boolean
}

export function OrderInformationCard({
  orderNumberPreview,
  orderNumber,
  phaseId,
  onPhaseChange,
  savedPhase,
  onRequestClose,
  responsibleUserId,
  onResponsibleChange,
  promised,
  onPromisedChange,
  notes,
  onNotesChange,
  compact,
}: OrderInformationCardProps) {
  const { t } = useTranslation()
  const { data: phases = [] } = usePhasesQuery()
  const { data: members = [] } = useTeamMembersQuery()
  const promisedLabelId = useId()

  const responsibleOptions: FormSelectOption<string>[] = members.map((member) => ({
    value: member.id,
    label: technicianDisplayName(member),
  }))
  const promisedIncomplete = isPromisedIncomplete(promised)

  const noPhaseId = phases.find((phase) => phase.systemType === 'NoPhase')?.id ?? ''
  const closedPhaseId = phases.find((phase) => phase.systemType === 'Closed')?.id
  const phaseOptions: FormSelectOption<string>[] = phases.map((phase) => ({ value: phase.id, label: phase.name }))

  if (savedPhase && !phases.some((phase) => phase.id === savedPhase.id)) {
    phaseOptions.push({ value: savedPhase.id, label: savedPhase.name, disabled: true })
  }

  return (
    <Stack spacing={2}>
      {!compact && (
        <Typography variant="h4" component="h2">
          {t('orderInformation.title')}
        </Typography>
      )}

      {(orderNumberPreview !== undefined || orderNumber !== undefined) && (
        // The same two-column grid as Status below, so the number is as wide as that field.
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2 }}>
          {orderNumberPreview !== undefined && (
            <AutoNumberField
              label={t('orderInformation.orderNumber')}
              value={orderNumberPreview}
              hint={t('orderInformation.orderNumberAutoHint')}
            />
          )}
          {orderNumber !== undefined && <FormTextField label={t('orderInformation.orderNumber')} value={orderNumber} disabled />}
        </Box>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2 }}>
        <FormSelect
          label={t('orderInformation.phase')}
          value={phaseId || noPhaseId}
          onChange={(value) => (value === closedPhaseId ? onRequestClose() : onPhaseChange(value))}
          options={phaseOptions}
        />

        <FormSelect
          label={t('orderInformation.responsible')}
          placeholder={t('orderInformation.noResponsible')}
          value={responsibleUserId}
          onChange={onResponsibleChange}
          options={responsibleOptions}
          clearable
        />
      </Box>

      <Stack role="group" aria-labelledby={promisedLabelId} spacing={0.75}>
        <Typography id={promisedLabelId} variant="subtitle2" component="span" sx={{ color: 'text.primary' }}>
          {t('orderInformation.promisedAt')}
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          <AppDatePicker
            ariaLabel={t('orderInformation.promisedDate')}
            value={promised.date ? DateTime.fromISO(promised.date) : null}
            onChange={(value) => {
              if (value === null) {
                onPromisedChange(EMPTY_PROMISED)
              } else if (value.isValid) {
                onPromisedChange({ ...promised, date: value.toISODate() })
              }
            }}
            // The column is narrow (the date shares a row with the time): a four-digit year is cut off in it.
            format="dd.MM.yy"
          />
          <AppTimeField
            ariaLabel={t('orderInformation.promisedTime')}
            value={promised.minutes}
            onChange={(minutes) => onPromisedChange({ ...promised, minutes })}
            stepMinutes={5}
            error={promisedIncomplete && promised.minutes === null}
          />
        </Box>
        {promisedIncomplete && (
          <Typography variant="caption" role="alert" sx={{ color: 'error.main' }}>
            {t('orderInformation.promisedIncomplete')}
          </Typography>
        )}
      </Stack>

      <FormTextField
        label={t('orderInformation.notes')}
        placeholder={t('orderInformation.notesPlaceholder')}
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        multiline
        minRows={compact ? 5 : 3}
        slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.orderNotes } }}
      />
    </Stack>
  )
}
