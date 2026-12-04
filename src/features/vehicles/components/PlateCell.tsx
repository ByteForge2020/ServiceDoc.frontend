import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { VehicleListItem } from '../types'

/** The plate as a small framed tag; a vehicle without one shows its VIN, quietly. */
export function PlateCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t } = useTranslation()

  if (vehicle.licensePlate) {
    return (
      <Box
        component="span"
        sx={{
          display: 'inline-block',
          px: 1,
          py: 0.5,
          border: 1,
          borderColor: 'text.disabled',
          borderRadius: '6px',
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="body2" component="span" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
          {vehicle.licensePlate}
        </Typography>
      </Box>
    )
  }

  if (vehicle.vin) {
    return (
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {t('vehicles.vin', { vin: vehicle.vin })}
      </Typography>
    )
  }

  return <Typography variant="body2" sx={{ color: 'text.disabled' }}>—</Typography>
}
