export interface ServicePriority {
  /** 0-based, from the most urgent. */
  order: number
  name: string
  /** Days left up to which the priority applies, inclusive; null (the last one only) = no upper bound. */
  upToDays: number | null
  /** A key of the fixed palette (`PRIORITY_COLOR_KEYS` in theme.ts): a hue, optionally with a shade. */
  colorKey: string
}

export const MAX_SERVICE_PRIORITIES = 10
export const MAX_PRIORITY_DAYS = 36500
export const MAX_PRIORITY_NAME_LENGTH = 50
