import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { serviceRuleName } from '../../settings/serviceRules/ruleName'
import { useServiceRulesQuery } from '../../settings/serviceRules/queries'
import { formatServiceDate } from '../formatServiceDate'
import type { VehicleListItem } from '../types'

export function NextServiceCell({ vehicle }: { vehicle: VehicleListItem }) {
  const { t, i18n } = useTranslation()
  const { data: rules } = useServiceRulesQuery()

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

  return (
    <Tooltip title={explanation()} describeChild>
      <Typography variant="body2" component="span" tabIndex={0}>
        {formatServiceDate(vehicle.nextServiceDate, i18n.language)}
      </Typography>
    </Tooltip>
  )
}
