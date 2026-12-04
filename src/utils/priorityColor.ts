import { PRIORITY_COLOR_KEYS, type PriorityColorKey } from '../theme'

import type { TFunction } from 'i18next'

export function isPriorityColorKey(value: string | null | undefined): value is PriorityColorKey {
  return PRIORITY_COLOR_KEYS.some((key) => key === value)
}

/** "Red", or "Red, dark" for a shade of it. */
export function priorityColorLabel(key: PriorityColorKey, t: TFunction): string {
  const [hue, shade] = key.split('-')
  const name = t(`servicePriorities.hues.${hue}`)

  return shade ? `${name}, ${t(`servicePriorities.shades.${shade}`)}` : name
}
