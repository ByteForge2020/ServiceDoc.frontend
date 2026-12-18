import { useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { FormTextField } from '../../../../components/form/FormTextField'
import { FIELD_LIMITS } from '../../../../utils/fieldLimits'

interface RejectServiceDialogProps {
  /** The service's name as shown on the row. */
  name: string
  onConfirm: (reason: string) => void
  onClose: () => void
}

/**
 * The question "reject this service?" with the optional reason beside it, so it cannot be a plain `useConfirm`. It is
 * mounted only while open, so the reason starts empty every time.
 */
export function RejectServiceDialog({ name, onConfirm, onClose }: RejectServiceDialogProps) {
  const { t } = useTranslation()
  const [reason, setReason] = useState('')

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{t('estimate.rejectTitle')}</DialogTitle>
      <DialogContent>
        <Stack spacing={2}>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {t('estimate.rejectConfirm', { name: name.trim() || t('estimate.unnamedItem') })}
          </Typography>

          <FormTextField
            label={t('estimate.rejectReason')}
            placeholder={t('estimate.rejectReasonPlaceholder')}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            multiline
            minRows={3}
            slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.rejectionReason } }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button variant="contained" onClick={() => onConfirm(reason.trim())}>
          {t('estimate.rejectConfirmLabel')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
