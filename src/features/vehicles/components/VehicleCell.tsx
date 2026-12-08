import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { BrandLogo } from '../../../components/BrandLogo'
import type { VehicleListItem } from '../types'

/** The brand's emblem, then "Brand Model" with the year beneath. */
export function VehicleCell({ vehicle }: { vehicle: VehicleListItem }) {
  const name = [vehicle.brandName, vehicle.modelName].filter(Boolean).join(' ')

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <BrandLogo name={vehicle.brandName} size="small" />
      <Stack>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {name || '—'}
        </Typography>
        {vehicle.year != null && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {vehicle.year}
          </Typography>
        )}
      </Stack>
    </Stack>
  )
}
