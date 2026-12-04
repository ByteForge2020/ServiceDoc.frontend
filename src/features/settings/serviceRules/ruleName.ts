import type { TFunction } from 'i18next'
import type { ServiceRule } from './types'

/** "Toyota Corolla 2018": the fields the rule matches on; "All vehicles" when it matches every vehicle. */
export function serviceRuleName(rule: ServiceRule, t: TFunction): string {
  const parts = [rule.brandName, rule.modelName, rule.year != null ? String(rule.year) : null].filter(Boolean)

  return parts.length > 0 ? parts.join(' ') : t('serviceRules.allVehicles')
}
