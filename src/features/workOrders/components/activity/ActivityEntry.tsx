import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import LinkOffOutlinedIcon from '@mui/icons-material/LinkOffOutlined'
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../../app/shop/useShopTimeZone'
import { technicianAvatar } from '../../../../theme'
import { formatShopDateTime } from '../../../../utils/formatShopDateTime'
import type { WorkOrderActivity, WorkOrderActivityType } from '../../types'
import { ActivityChangeLine } from './ActivityChangeLine'

interface ActivityEntryProps {
  entry: WorkOrderActivity
  format: (field: string | null, value: string | null) => string
  /** The oldest entry ends the rail. */
  isLast: boolean
}

const ICONS = {
  Created: AddCircleOutlineIcon,
  Updated: EditOutlinedIcon,
  Closed: LockOutlinedIcon,
  Reopened: LockOpenOutlinedIcon,
  LinkShared: LinkOutlinedIcon,
  LinkRevoked: LinkOffOutlinedIcon,
} satisfies Record<WorkOrderActivityType, unknown>

/** One action on the order: its kind on a rail marker, who and when under the title, then what it changed. */
export function ActivityEntry({ entry, format, isLast }: ActivityEntryProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()
  const Icon = ICONS[entry.type]

  return (
    <Box component="li" sx={{ display: 'flex', gap: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <Box
          sx={(theme) => ({
            width: theme.spacing(4),
            height: theme.spacing(4),
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            bgcolor: technicianAvatar.bg,
            color: technicianAvatar.fg,
          })}
        >
          <Icon fontSize="small" aria-hidden />
        </Box>
        {!isLast && <Box sx={{ flex: 1, width: '1px', my: 0.5, bgcolor: 'divider' }} />}
      </Box>

      <Box sx={{ minWidth: 0, flex: 1, pb: isLast ? 0 : 3 }}>
        <Typography variant="subtitle1" component="h3">
          {t(`workOrderActivity.type.${entry.type}`)}
        </Typography>

        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
          {entry.userName ?? t('workOrderActivity.system')}
          {' · '}
          {formatShopDateTime(entry.createdAt, zone)}
        </Typography>

        {entry.changes.length > 0 && (
          <Box component="ul" sx={{ m: 0, mt: 1.5, p: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 1 }}>
            {entry.changes.map((change, index) => (
              // A change has no id of its own: the list is never reordered, so its position is its identity.
              <ActivityChangeLine key={index} change={change} format={format} />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
