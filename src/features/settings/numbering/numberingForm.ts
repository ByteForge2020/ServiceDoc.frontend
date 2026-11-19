import type { NumberingSettings, NumberingUpdate, NumberPrefixType } from '../../../app/shop/shopApi'
import { parseStartNumber } from '../../../utils/numbering'

/**
 * The numbering card's inputs, as typed. The start is text so that it can be empty while the user retypes it. `null` means
 * the user has not touched it: it then follows the shop's next number, which moves on whenever an order is created, so the
 * form never goes stale (nor reports changes nobody made) while the tab is open.
 */
export interface NumberingFormState {
  enabled: boolean
  prefixType: NumberPrefixType
  customPrefix: string
  start: string | null
}

export function numberingToFormState(saved: NumberingSettings): NumberingFormState {
  return {
    enabled: saved.enabled,
    prefixType: saved.prefixType,
    customPrefix: saved.customPrefix,
    start: null,
  }
}

/** What the start field shows: what was typed, else the number the next one would get (never below the highest in use). */
export function startFieldText(form: NumberingFormState, saved: NumberingSettings): string {
  return form.start ?? String(saved.nextNumber)
}

export function isNumberingDirty(form: NumberingFormState, saved: NumberingSettings): boolean {
  return (
    form.enabled !== saved.enabled ||
    form.prefixType !== saved.prefixType ||
    form.customPrefix.trim() !== saved.customPrefix ||
    (form.start !== null && form.start !== String(saved.nextNumber))
  )
}

/** The start is only required while numbering is on; while it is off the typed value is kept for later. */
export function isStartMissing(form: NumberingFormState): boolean {
  return form.enabled && form.start !== null && parseStartNumber(form.start) === null
}

export function buildNumberingUpdate(form: NumberingFormState, saved: NumberingSettings): NumberingUpdate {
  const typed = form.start === null ? null : parseStartNumber(form.start)

  // A start nobody typed is only sent when numbering is being switched on (the server then wants it above every number in
  // use). Otherwise the saved one goes back unchanged, so saving other settings is never refused because orders have been
  // numbered since the screen was opened.
  const untouched = form.enabled && !saved.enabled ? saved.nextNumber : saved.startFrom

  return {
    enabled: form.enabled,
    prefixType: form.prefixType,
    customPrefix: form.customPrefix.trim(),
    start: typed ?? untouched,
  }
}
