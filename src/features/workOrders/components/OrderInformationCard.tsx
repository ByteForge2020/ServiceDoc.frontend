import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { AutoNumberField } from '../../../components/form/AutoNumberField'
import { FormSelect, type FormSelectOption } from '../../../components/form/FormSelect'
import { FormTextField } from '../../../components/form/FormTextField'
import { usePhasesQuery } from '../../settings/phases/queries'

interface OrderInformationCardProps {
  /**
   * While an order is being created under automatic numbering: the number it would get now. It is shown in a locked field,
   * since the server assigns the real one on save. Absent otherwise: a saved order's number is in the page header and
   * is never edited.
   */
  orderNumberPreview?: string
  /** Selected phase id; empty means "not chosen yet", which shows (and saves) the shop's "No phase". */
  phaseId: string
  onPhaseChange: (value: string) => void
  /** The phase saved on the order (edit screen). If it has since been deleted it stays visible but cannot be re-selected. */
  savedPhase?: { id: string; name: string }
  /**
   * Choosing the "Closed Order" phase doesn't change the select: it asks to close the order, which has its own
   * confirmation, instead (the same as the Close button).
   */
  onRequestClose: () => void
  notes: string
  onNotesChange: (value: string) => void
  /** The surrounding section carries the heading, so none is drawn here. */
  compact?: boolean
}

export function OrderInformationCard({
  orderNumberPreview,
  phaseId,
  onPhaseChange,
  savedPhase,
  onRequestClose,
  notes,
  onNotesChange,
  compact,
}: OrderInformationCardProps) {
  const { t } = useTranslation()
  const { data: phases = [] } = usePhasesQuery()

  const noPhaseId = phases.find((phase) => phase.systemType === 'NoPhase')?.id ?? ''
  const closedPhaseId = phases.find((phase) => phase.systemType === 'Closed')?.id
  const phaseOptions: FormSelectOption<string>[] = phases.map((phase) => ({ value: phase.id, label: phase.name }))

  if (savedPhase && !phases.some((phase) => phase.id === savedPhase.id)) {
    phaseOptions.push({ value: savedPhase.id, label: savedPhase.name, disabled: true })
  }

  return (
    <Stack spacing={3}>
      {!compact && (
        <Typography variant="h4" component="h2">
          {t('orderInformation.title')}
        </Typography>
      )}

      {orderNumberPreview !== undefined && (
        <AutoNumberField
          label={t('orderInformation.orderNumber')}
          value={orderNumberPreview}
          hint={t('orderInformation.orderNumberAutoHint')}
        />
      )}

      <FormSelect
        label={t('orderInformation.phase')}
        value={phaseId || noPhaseId}
        onChange={(value) => (value === closedPhaseId ? onRequestClose() : onPhaseChange(value))}
        options={phaseOptions}
      />

      <FormTextField
        label={t('orderInformation.notes')}
        placeholder={t('orderInformation.notesPlaceholder')}
        value={notes}
        onChange={(event) => onNotesChange(event.target.value)}
        multiline
        minRows={compact ? 5 : 3}
      />
    </Stack>
  )
}
