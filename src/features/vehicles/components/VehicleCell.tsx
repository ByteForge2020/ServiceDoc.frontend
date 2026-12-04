import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import Avatar from '@mui/material/Avatar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import type { VehicleListItem } from '../types'

/** The brand's initial on a soft tint, then "Brand Model" with the year beneath. */
export function VehicleCell({ vehicle }: { vehicle: VehicleListItem }) {
  const name = [vehicle.brandName, vehicle.modelName].filter(Boolean).join(' ')

  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
      <Avatar
        sx={(theme) => ({
          width: 32,
          height: 32,
          bgcolor: alpha(theme.palette.primary.main, 0.12),
          color: 'primary.dark',
          ...theme.typography.body2,
          fontWeight: 600,
        })}
      >
        {vehicle.brandName ? vehicle.brandName.charAt(0).toUpperCase() : <DirectionsCarOutlinedIcon fontSize="small" />}
      </Avatar>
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
