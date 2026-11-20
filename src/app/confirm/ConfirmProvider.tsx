import { useCallback, useState, type ReactNode } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import {
  ConfirmChoiceContext,
  ConfirmContext,
  type ConfirmChoice,
  type ConfirmChoiceFn,
  type ConfirmFn,
  type ConfirmOptions,
} from './ConfirmContext'

interface PendingConfirm {
  options: ConfirmOptions
  resolve: (value: ConfirmChoice) => void
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const [pending, setPending] = useState<PendingConfirm | null>(null)

  const choose = useCallback<ConfirmChoiceFn>((options) => {
    return new Promise<ConfirmChoice>((resolve) => {
      setPending({ options, resolve })
    })
  }, [])

  const confirm = useCallback<ConfirmFn>(
    async (options) => (await choose({ ...options, alternativeLabel: undefined })) === 'confirm',
    [choose],
  )

  function handleResolve(result: ConfirmChoice) {
    pending?.resolve(result)
    setPending(null)
  }

  const alternativeLabel = pending?.options.alternativeLabel
  const color = pending?.options.destructive ? 'error' : 'primary'

  return (
    <ConfirmContext.Provider value={confirm}>
      <ConfirmChoiceContext.Provider value={choose}>
        {children}
        <Dialog
          open={!!pending}
          onClose={() => handleResolve('cancel')}
          maxWidth="xs"
          fullWidth
          slotProps={{ paper: { sx: { borderRadius: '12px' } } }}
        >
          <DialogTitle>{pending?.options.title ?? t('common.areYouSure')}</DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ color: 'text.secondary', whiteSpace: 'pre-line' }}>
              {pending?.options.message}
            </Typography>
          </DialogContent>
          {alternativeLabel ? (
            // Two ways to go on: each gets its own full-width button, the milder one first, cancel last.
            <DialogActions sx={{ px: 3, pb: 3, flexDirection: 'column', alignItems: 'stretch', gap: 1 }}>
              <Button variant="contained" color={color} onClick={() => handleResolve('confirm')}>
                {pending?.options.confirmLabel ?? t('common.confirm')}
              </Button>
              <Button variant="outlined" color={color} onClick={() => handleResolve('alternative')}>
                {alternativeLabel}
              </Button>
              <Button variant="text" color="inherit" onClick={() => handleResolve('cancel')}>
                {pending?.options.cancelLabel ?? t('common.cancel')}
              </Button>
            </DialogActions>
          ) : (
            <DialogActions sx={{ px: 3, pb: 3 }}>
              {!pending?.options.hideCancel && (
                <Button variant="outlined" onClick={() => handleResolve('cancel')}>
                  {pending?.options.cancelLabel ?? t('common.cancel')}
                </Button>
              )}
              <Button variant="contained" color={color} onClick={() => handleResolve('confirm')}>
                {pending?.options.confirmLabel ?? t('common.confirm')}
              </Button>
            </DialogActions>
          )}
        </Dialog>
      </ConfirmChoiceContext.Provider>
    </ConfirmContext.Provider>
  )
}
