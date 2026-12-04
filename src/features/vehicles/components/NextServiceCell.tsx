import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { serviceRuleName } from '../../settings/serviceRules/ruleName'
import { useServiceRulesQuery } from '../../settings/serviceRules/queries'
import { daysFromToday, formatServiceDate } from '../formatServiceDate'
import type { VehicleListItem } from '../types'

export function NextServiceCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t, i18n } = useTranslation()
  const zone = useShopTimeZone()
  const { data: rules } = useServiceRulesQuery()
  const daysLeft = daysFromToday(vehicle.nextServiceDate, zone)

  function explanation(): string {
    if (!vehicle.lastServiceDate) {
      return t('vehicles.tooltip.noVisits')
    }

    if (!vehicle.nextServiceDate) {
      return t('vehicles.tooltip.noRule')
    }

    const rule = rules?.find((r) => r.id === vehicle.nextServiceRuleId)

    // The rules are still loading: better no hint than a wrong one.
    if (!rule) {
      return ''
    }

    const common = {
      rule: serviceRuleName(rule, t),
      date: formatServiceDate(vehicle.lastServiceDate, i18n.language),
    }

    if (vehicle.nextServiceBasis === 'Mileage') {
      return t('vehicles.tooltip.mileage', {
        ...common,
        km: new Intl.NumberFormat(i18n.language).format(rule.mileageKm ?? 0),
        avg: new Intl.NumberFormat(i18n.language).format(Math.round(vehicle.avgKmPerDay ?? 0)),
      })
    }

    return t('vehicles.tooltip.months', { ...common, months: rule.months ?? 0 })
  }

  function relative(days: number): string {
    if (days < 0) {
      return t('vehicles.overdueBy', { count: -days })
    }

    return days === 0 ? t('vehicles.today') : t('vehicles.inDays', { count: days })
  }

  return (
    <Tooltip title={explanation()} describeChild>
      <Stack tabIndex={0} sx={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
        {daysLeft == null ? (
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>—</Typography>
        ) : (
          <>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {formatServiceDate(vehicle.nextServiceDate, i18n.language)}
            </Typography>
            <Typography variant="caption" sx={{ color: vehicle.overdue ? 'error.main' : 'text.secondary', fontWeight: vehicle.overdue ? 600 : 400 }}>
              {relative(daysLeft)}
            </Typography>
          </>
        )}
      </Stack>
    </Tooltip>
  )
}
