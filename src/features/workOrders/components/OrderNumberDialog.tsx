import { useState, type FormEvent } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import { FormTextField } from '../../../components/form/FormTextField'
import { MANUAL_NUMBER_MAX_LENGTH } from '../../../utils/numbering'

interface OrderNumberDialogProps {
  title: string
  confirmLabel: string
  pending: boolean
  /** The server said the typed number is taken: shown under the field until the number is edited. */
  numberInUse: boolean
  /** The number was edited: the owner clears `numberInUse`. */
  onNumberChange: () => void
  onConfirm: (orderNumber: string) => void
  onClose: () => void
}

/**
 * Asks for a work order number (up to 15 characters) when the shop's automatic work order numbering is off. The owner does
 * what follows: creating an order with it, or converting an appointment into one. Mount it only while it is open, so
 * every opening starts with an empty field.
 */
export function OrderNumberDialog({
  title,
  confirmLabel,
  pending,
  numberInUse,
  onNumberChange,
  onConfirm,
  onClose,
}: OrderNumberDialogProps) {
  const { t } = useTranslation()
  const [orderNumber, setOrderNumber] = useState('')

  const trimmed = orderNumber.trim()
  const canConfirm = trimmed.length > 0 && !pending

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (canConfirm) {
      onConfirm(trimmed)
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" slotProps={{ paper: { sx: { borderRadius: '12px' } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title}
        <IconButton onClick={onClose} size="small" aria-label={t('common.cancel')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <form onSubmit={handleSubmit} noValidate>
          <Stack spacing={3} sx={{ pt: 1 }}>
            <FormTextField
              label={t('orderNumberDialog.orderNumber')}
              placeholder={t('orderNumberDialog.orderNumberPlaceholder')}
              value={orderNumber}
              onChange={(event) => {
                setOrderNumber(event.target.value)
                onNumberChange()
              }}
              error={numberInUse}
              helperText={numberInUse ? t('orderNumberDialog.orderNumberInUse') : undefined}
              slotProps={{ htmlInput: { maxLength: MANUAL_NUMBER_MAX_LENGTH } }}
              autoFocus
              required
            />

            <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={onClose} disabled={pending}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={!canConfirm} loading={pending}>
                {confirmLabel}
              </Button>
            </Stack>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}
