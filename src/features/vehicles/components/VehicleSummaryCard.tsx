import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { BrandLogo } from '../../../components/BrandLogo'
import { LicensePlate } from '../../../components/LicensePlate'
import { tableBorder } from '../../../theme'
import { formatShopDateParts } from '../../../utils/formatShopDateTime'
import { useWorkOrdersPageQuery } from '../../workOrders/queries'
import { useVehicleRejectedServicesQuery } from '../queries'
import type { Vehicle } from '../types'
import { GRID_PAGE_SIZE } from './gridColumns'

interface StatProps {
  label: string
  value: string
}

function Stat({ label, value }: StatProps) {
  return (
    <Stack spacing={0.5} sx={{ minWidth: 96 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Typography>
    </Stack>
  )
}

/** Who this car is at a glance: its emblem, name and plate on the left, the figures the grids below add up to on the right. */
export function VehicleSummaryCard({ vehicle }: { vehicle: Vehicle }) {
  const { t, i18n } = useTranslation()
  const workOrders = useWorkOrdersPageQuery(1, GRID_PAGE_SIZE, { vehicleId: vehicle.id })
  const rejected = useVehicleRejectedServicesQuery(vehicle.id, 1, GRID_PAGE_SIZE)
  const zone = useShopTimeZone()
  // The odometer belongs to a visit, so the figure says which one it was read on.
  const readingDate = formatShopDateParts(vehicle.lastMileageAt, zone)?.date

  const name = [vehicle.brandName, vehicle.modelName].filter(Boolean).join(' ') || t('vehicleDetails.summary.unknownVehicle')
  const details = [vehicle.year, vehicle.vin ? `${t('vehicleDetails.summary.vin')} ${vehicle.vin}` : null].filter(Boolean).join(' · ')
  const count = (total: number | undefined) => (total === undefined ? '—' : total.toLocaleString(i18n.language))

  return (
    <Paper
      variant="outlined"
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, p: 3, borderRadius: '12px', border: tableBorder }}
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0, flex: '1 1 320px' }}>
        <BrandLogo name={vehicle.brandName} size="large" />

        <Stack spacing={1} sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
            <Typography variant="h3" component="p" noWrap>
              {name}
            </Typography>
            {vehicle.licensePlate && <LicensePlate value={vehicle.licensePlate} country={vehicle.licensePlateCountry} />}
          </Stack>

          {details && (
            <Typography variant="body2" noWrap sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
              {details}
            </Typography>
          )}
        </Stack>
      </Stack>

      <Stack
        direction="row"
        spacing={3}
        sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 2 }}
        divider={<Box aria-hidden sx={{ alignSelf: 'stretch', borderLeft: tableBorder }} />}
      >
        <Stat
          label={readingDate ? `${t('vehicleDetails.summary.mileage')} · ${readingDate}` : t('vehicleDetails.summary.mileage')}
          value={
            vehicle.lastMileage == null
              ? '—'
              : `${vehicle.lastMileage.toLocaleString(i18n.language)}\u00A0${t('vehicleDetails.summary.km')}`
          }
        />
        <Stat label={t('vehicleDetails.summary.workOrders')} value={count(workOrders.data?.totalCount)} />
        <Stat label={t('vehicleDetails.summary.rejectedServices')} value={count(rejected.data?.totalCount)} />
      </Stack>
    </Paper>
  )
}
