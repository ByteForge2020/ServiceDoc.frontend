import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useFormatPhone } from '../../../app/shop/useFormatPhone'
import type { VehicleListItem } from '../types'

export function CustomerCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t } = useTranslation()
  const formatPhone = useFormatPhone()

  if (!vehicle.customerName) {
    return <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('vehicles.noCustomer')}</Typography>
  }

  return (
    <Stack>
      <Typography variant="body2">{vehicle.customerName}</Typography>
      {vehicle.customerPhone && (
        <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
          {formatPhone(vehicle.customerPhone)}
        </Typography>
      )}
    </Stack>
  )
}
