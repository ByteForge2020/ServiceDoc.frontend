import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { tableBorder } from '../../../theme'
import { formatShopDateTime } from '../../../utils/formatShopDateTime'
import type { WorkOrder } from '../types'

interface WorkOrderSummaryBarProps {
  workOrder: Pick<WorkOrder, 'createdAt' | 'updatedAt' | 'appointmentNumber'>
  /** The page's actions on the order (print, ...), at the left edge. */
  actions?: ReactNode
}

interface SummaryItemProps {
  label: string
  children: ReactNode
}

function SummaryItem({ label, children }: SummaryItemProps) {
  return (
    <Box>
      <Typography variant="captionStrong" component="dt" sx={{ display: 'block' }}>
        {label}
      </Typography>
      <Typography variant="body2" component="dd" sx={{ m: 0, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
        {children}
      </Typography>
    </Box>
  )
}

/**
 * The read-only facts about a saved order: the top strip of the card that holds the tabs' content, so they stay in view
 * on every tab. It draws no frame of its own, only the rule under it.
 */
export function WorkOrderSummaryBar({ workOrder, actions }: WorkOrderSummaryBarProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()

  return (
    <Box
      sx={{
        px: { xs: 2.5, md: 4 },
        py: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        columnGap: 4,
        // The page-background fill the table headers have.
        bgcolor: 'background.default',
        borderBottom: tableBorder,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{actions}</Box>

      <Box component="dl" sx={{ m: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', columnGap: 8, rowGap: 2 }}>
        <SummaryItem label={t('workOrderSummary.appointment')}>{workOrder.appointmentNumber ?? '—'}</SummaryItem>

        <SummaryItem label={t('workOrderSummary.created')}>{formatShopDateTime(workOrder.createdAt, zone)}</SummaryItem>

        <SummaryItem label={t('workOrderSummary.updated')}>{formatShopDateTime(workOrder.updatedAt, zone)}</SummaryItem>
      </Box>
    </Box>
  )
}
