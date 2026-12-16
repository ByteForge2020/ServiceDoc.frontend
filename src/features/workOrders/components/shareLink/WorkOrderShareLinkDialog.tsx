import { useEffect } from 'react'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../../api/errorMessage'
import { useConfirm } from '../../../../app/confirm/useConfirm'
import { useShopTimeZone } from '../../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../../app/toasters/useToasters'
import { formatShopDateTime } from '../../../../utils/formatShopDateTime'
import { useCreateShareLinkMutation, useRevokeShareLinkMutation, useWorkOrderShareLinkQuery } from '../../queries'

interface WorkOrderShareLinkDialogProps {
  workOrderId: string
  orderNumber: string
  onClose: () => void
}

/**
 * The short link a shop sends the customer so they can follow the order without signing in. Every change here (making,
 * replacing, revoking) is saved at once, so closing never asks anything. Mount it only while it is open.
 */
export function WorkOrderShareLinkDialog({ workOrderId, orderNumber, onClose }: WorkOrderShareLinkDialogProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const confirm = useConfirm()
  const zone = useShopTimeZone()
  const { data: link, isPending, isError, error } = useWorkOrderShareLinkQuery(workOrderId)
  const create = useCreateShareLinkMutation(workOrderId)
  const revoke = useRevokeShareLinkMutation(workOrderId)
  const url = link ? `${import.meta.env.VITE_PUBLIC_LINK_ORIGIN ?? window.location.origin}/s/${link.token}` : ''
  const busy = create.isPending || revoke.isPending

  useEffect(() => {
    if (isError) {
      toasters.error(extractErrorMessage(error, t('shareLink.loadError')))
    }
  }, [isError, error, toasters, t])

  const makeLink = async (replace: boolean) => {
    try {
      await create.mutateAsync(replace)
    } catch (e) {
      toasters.error(extractErrorMessage(e, t('shareLink.createError')))
    }
  }

  const revokeLink = async () => {
    const confirmed = await confirm({
      title: t('shareLink.revokeConfirmTitle'),
      message: t('shareLink.revokeConfirmMessage'),
      confirmLabel: t('shareLink.revoke'),
      destructive: true,
    })

    if (!confirmed) {
      return
    }

    try {
      await revoke.mutateAsync()
      toasters.success(t('shareLink.revoked'))
    } catch (e) {
      toasters.error(extractErrorMessage(e, t('shareLink.revokeError')))
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toasters.success(t('shareLink.copied'))
    } catch {
      toasters.error(t('shareLink.copyError'))
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="work-order-share-link-title">
      <DialogTitle id="work-order-share-link-title">
        {t('shareLink.title')}
        <Typography variant="body2" component="p" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
          {t('shareLink.subtitle', { number: orderNumber })}
        </Typography>
      </DialogTitle>

      <DialogContent>
        {isPending ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={2}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {link ? t('shareLink.description') : t('shareLink.noLink')}
            </Typography>

            {link && (
              <>
                <Stack spacing={0.5}>
                  <Typography variant="subtitle2">{t('shareLink.field')}</Typography>
                  <Link
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body1"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, alignSelf: 'flex-start', overflowWrap: 'anywhere' }}
                  >
                    {url}
                    <OpenInNewOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} />
                  </Link>
                </Stack>

                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {link.viewCount === 0
                    ? t('shareLink.neverOpened')
                    : t('shareLink.opened', { count: link.viewCount, date: formatShopDateTime(link.lastViewedAt, zone) })}
                </Typography>
              </>
            )}
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        {link && (
          <Button variant="outlined" color="error" onClick={() => void revokeLink()} loading={revoke.isPending} disabled={create.isPending} sx={{ mr: 'auto' }}>
            {t('shareLink.revoke')}
          </Button>
        )}

        <Button variant="outlined" onClick={onClose}>
          {t('common.close')}
        </Button>

        {link ? (
          <Button variant="contained" onClick={() => void copy()} disabled={busy}>
            {t('shareLink.copy')}
          </Button>
        ) : (
          <Button variant="contained" onClick={() => void makeLink(false)} loading={create.isPending} disabled={isPending || isError}>
            {t('shareLink.create')}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}
