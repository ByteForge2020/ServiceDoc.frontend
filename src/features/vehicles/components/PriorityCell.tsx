import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { PriorityChip } from '../../../components/PriorityChip'
import type { VehicleListItem } from '../types'

export function PriorityCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t } = useTranslation()

  if (!vehicle.priorityName) {
    return <Typography variant="body2">—</Typography>
  }

  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <PriorityChip colorKey={vehicle.priorityColor} label={vehicle.priorityName} />
      {vehicle.overdue && (
        <Typography variant="caption" sx={{ color: 'error.main', fontWeight: 600 }}>
          {t('vehicles.overdue')}
        </Typography>
      )}
    </Stack>
  )
}
