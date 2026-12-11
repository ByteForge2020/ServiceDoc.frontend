import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { LicensePlate } from '../../../components/LicensePlate'
import type { VehicleListItem } from '../types'

/** The plate as a small framed tag; a vehicle without one shows its VIN, quietly. */
export function PlateCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t } = useTranslation()

  if (vehicle.licensePlate) {
    return <LicensePlate value={vehicle.licensePlate} />
  }

  if (vehicle.vin) {
    return (
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {t('vehicles.vin', { vin: vehicle.vin })}
      </Typography>
    )
  }

  return <Typography variant="body2" sx={{ color: 'text.secondary' }}>—</Typography>
}
