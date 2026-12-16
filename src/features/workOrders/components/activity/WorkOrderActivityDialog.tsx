import { useEffect, useState } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../../api/errorMessage'
import type { DiscountType } from '../../../../app/shop/shopApi'
import { useToasters } from '../../../../app/toasters/useToasters'
import { Pagination } from '../../../../components/Pagination'
import { useWorkOrderActivityQuery } from '../../queries'
import { ActivityEntry } from './ActivityEntry'
import { useActivityValueFormat } from './useActivityValueFormat'

/** Fixed for this screen, like every paged list: not chosen by the user. */
const PAGE_SIZE = 20

interface WorkOrderActivityDialogProps {
  workOrderId: string
  orderNumber: string
  discountType: DiscountType
  onClose: () => void
}

/**
 * The order's activity log: who changed what and when, newest first, from the creation of the order. Read-only, so
 * closing it never asks anything. Mount it only while it is open: every opening starts on the first page.
 */
export function WorkOrderActivityDialog({ workOrderId, orderNumber, discountType, onClose }: WorkOrderActivityDialogProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const format = useActivityValueFormat(discountType)
  const [page, setPage] = useState(1)
  const { data, isPending, isError, error, isPlaceholderData } = useWorkOrderActivityQuery(workOrderId, page, PAGE_SIZE)

  useEffect(() => {
    if (isError) {
      toasters.error(extractErrorMessage(error, t('workOrderActivity.loadError')))
    }
  }, [isError, error, toasters, t])

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" scroll="paper" aria-labelledby="work-order-activity-title">
      <DialogTitle id="work-order-activity-title" sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          {t('workOrderActivity.title')}
          <Typography variant="body2" component="p" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
            {t('workOrderActivity.subtitle', { number: orderNumber })}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" aria-label={t('common.close')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {isPending ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : data && data.items.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('workOrderActivity.empty')}
          </Typography>
        ) : (
          data && (
            <Stack spacing={3}>
              <Box
                component="ol"
                aria-busy={isPlaceholderData}
                sx={{ m: 0, p: 0, listStyle: 'none', opacity: isPlaceholderData ? 0.6 : 1 }}
              >
                {data.items.map((entry, index) => (
                  <ActivityEntry key={entry.id} entry={entry} format={format} isLast={index === data.items.length - 1} />
                ))}
              </Box>

              <Pagination page={data.page} totalCount={data.totalCount} pageSize={data.pageSize} onChange={setPage} />
            </Stack>
          )
        )}
      </DialogContent>
    </Dialog>
  )
}
