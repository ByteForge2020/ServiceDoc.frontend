import Typography from '@mui/material/Typography'
import { PriorityChip } from '../../../components/PriorityChip'
import type { VehicleListItem } from '../types'

export function PriorityCell({ vehicle }: { vehicle: VehicleListItem }) {
  if (!vehicle.priorityName) {
    return <Typography variant="body2" sx={{ color: 'text.secondary' }}>—</Typography>
  }

  return <PriorityChip colorKey={vehicle.priorityColor} label={vehicle.priorityName} />
}
