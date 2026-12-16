import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlineOutlined'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { WorkOrderActivityAction, WorkOrderActivityChange } from '../../types'

interface ActivityChangeLineProps {
  change: WorkOrderActivityChange
  format: (field: string | null, value: string | null) => string
}

const ICONS = {
  Added: AddCircleOutlineIcon,
  Removed: RemoveCircleOutlineIcon,
  Changed: EditOutlinedIcon,
} satisfies Record<WorkOrderActivityAction, unknown>

/** One thing an action changed: "Notes: — → Call back", "Service added: «Oil change» · 100 р.", "Product «Filter» · Qty: 1 → 4". */
export function ActivityChangeLine({ change, format }: ActivityChangeLineProps) {
  const { t } = useTranslation()
  const { subject, action, field, itemName, oldValue, newValue } = change
  const Icon = ICONS[action]
  const quotedName = itemName ? `«${itemName}»` : ''

  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
      {/* 16px beside body2 text; the icon names the kind of change, the words say it too. */}
      <Icon sx={{ fontSize: 16, color: 'text.secondary', flexShrink: 0, alignSelf: 'center' }} aria-hidden />

      <Typography variant="body2" component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        {action === 'Changed' ? (
          <>
            {subject !== 'Order' && (
              <Typography variant="subtitle2" component="span">
                {`${t(`workOrderActivity.subject.${subject}`)} ${quotedName}`}
                {' · '}
              </Typography>
            )}
            <Typography variant="body2" component="span" sx={{ color: 'text.secondary' }}>
              {`${t(`workOrderActivity.fields.${field}`)}: `}
            </Typography>
            <Typography
              variant="body2"
              component="span"
              sx={{ color: 'text.secondary', textDecoration: 'line-through', whiteSpace: 'pre-line' }}
            >
              {format(field, oldValue)}
            </Typography>{' '}
            <ArrowForwardIcon
              titleAccess={t('workOrderActivity.changedTo')}
              sx={{ fontSize: 16, color: 'text.secondary', verticalAlign: 'text-bottom' }}
            />{' '}
            <Typography variant="body2" component="span" sx={{ whiteSpace: 'pre-line' }}>
              {format(field, newValue)}
            </Typography>
          </>
        ) : (
          <>
            <Typography variant="subtitle2" component="span">
              {t(`workOrderActivity.${action === 'Added' ? 'added' : 'removed'}.${subject}`)}
              {': '}
            </Typography>
            {quotedName}
            {(action === 'Added' ? newValue : oldValue) !== null && (
              <Typography variant="body2" component="span" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
                {' · '}
                {format(null, action === 'Added' ? newValue : oldValue)}
              </Typography>
            )}
          </>
        )}
      </Typography>
    </Box>
  )
}
