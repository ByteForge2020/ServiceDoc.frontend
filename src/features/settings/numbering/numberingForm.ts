import type { NumberingSettings, NumberingUpdate, NumberPrefixType } from '../../../app/shop/shopApi'
import { parseStartNumber } from '../../../utils/numbering'

/** The numbering card's inputs, as typed. The start is text so that it can be empty while the user retypes it. */
export interface NumberingFormState {
  enabled: boolean
  prefixType: NumberPrefixType
  customPrefix: string
  start: string
}

/** The field shows the number the next one would get, which is never below the highest number already used. */
export function numberingToFormState(saved: NumberingSettings): NumberingFormState {
  return {
    enabled: saved.enabled,
    prefixType: saved.prefixType,
    customPrefix: saved.customPrefix,
    start: String(saved.nextNumber),
  }
}

export function isNumberingDirty(form: NumberingFormState, saved: NumberingSettings): boolean {
  const initial = numberingToFormState(saved)

  return (
    form.enabled !== initial.enabled ||
    form.prefixType !== initial.prefixType ||
    form.customPrefix.trim() !== initial.customPrefix ||
    form.start !== initial.start
  )
}

/** The start is only required while numbering is on; while it is off the typed value is kept for later. */
export function isStartMissing(form: NumberingFormState): boolean {
  return form.enabled && parseStartNumber(form.start) === null
}

export function buildNumberingUpdate(form: NumberingFormState, saved: NumberingSettings): NumberingUpdate {
  return {
    enabled: form.enabled,
    prefixType: form.prefixType,
    customPrefix: form.customPrefix.trim(),
    // Not empty while numbering is on (the form is invalid otherwise); while off, the saved start is kept.
    start: parseStartNumber(form.start) ?? saved.startFrom,
  }
}
