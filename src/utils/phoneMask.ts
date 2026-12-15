import type { ShopCountry } from '../app/shop/shopCountry'

/** A string is written as is once a digit follows it; a number is how many digits go in that group. */
type MaskToken = string | number

interface PhoneMask {
  countryCode: string
  pattern: MaskToken[]
}

// Kazakhstan shares the +7 code and the grouping of Russia; it stays a country of its own so its mask can change alone.
const MASKS: Record<ShopCountry, PhoneMask> = {
  Russia: { countryCode: '7', pattern: ['+7 (', 3, ') ', 3, '-', 2, '-', 2] },
  Kazakhstan: { countryCode: '7', pattern: ['+7 (', 3, ') ', 3, '-', 2, '-', 2] },
  UnitedStates: { countryCode: '1', pattern: ['+1 (', 3, ') ', 3, '-', 4] },
}

const NATIONAL_LENGTH = 10

/** The digits after the country code, from whatever was typed or pasted ("8 999…", "+7 999…", "999…"). */
export function nationalDigits(raw: string, country: ShopCountry): string {
  const { countryCode } = MASKS[country]
  let digits = raw.replace(/\D/g, '')

  if (raw.trim().startsWith('+')) {
    if (digits.startsWith(countryCode)) {
      digits = digits.slice(countryCode.length)
    }
  } else if (digits.length > NATIONAL_LENGTH) {
    // A number written with the code or the Russian trunk prefix 8.
    if (digits.startsWith(countryCode) || (countryCode === '7' && digits.startsWith('8'))) {
      digits = digits.slice(1)
    }
  }

  return digits.slice(0, NATIONAL_LENGTH)
}

/** "+7 (999) 123-45-67", built as far as the digits go, so nothing is left dangling to delete. */
export function formatPhone(raw: string, country: ShopCountry): string {
  const digits = nationalDigits(raw, country)

  if (digits.length === 0) {
    return ''
  }

  let result = ''
  let pending = ''
  let position = 0

  for (const token of MASKS[country].pattern) {
    if (typeof token === 'string') {
      pending += token
      continue
    }

    const group = digits.slice(position, position + token)

    if (group.length === 0) {
      break
    }

    result += pending + group
    pending = ''
    position += token
  }

  return result
}

/**
 * What is saved: the number with its country code and nothing else ("+79991234567", E.164), so telephony and messengers
 * can use it as it is. The mask is only how it is shown and typed.
 */
export function normalizePhone(raw: string, country: ShopCountry): string {
  const digits = nationalDigits(raw, country)

  return digits.length === 0 ? '' : `+${MASKS[country].countryCode}${digits}`
}

/** Empty is fine (the phone is optional); a number that was started has to be finished. */
export function isCompletePhone(value: string): boolean {
  const digits = value.replace(/\D/g, '')

  return digits.length === 0 || digits.length === NATIONAL_LENGTH + 1
}

export function phonePlaceholder(country: ShopCountry): string {
  return MASKS[country].pattern.map((token) => (typeof token === 'number' ? '0'.repeat(token) : token)).join('')
}

/** Where the caret goes in the formatted text so it stays after the same digit the user was typing next to. */
export function caretPosition(formatted: string, digitsBeforeCaret: number, country: ShopCountry): number {
  const prefixLength = String(MASKS[country].pattern[0]).length

  if (digitsBeforeCaret === 0) {
    return Math.min(prefixLength, formatted.length)
  }

  let counted = 0

  for (let index = prefixLength; index < formatted.length; index++) {
    if (/\d/.test(formatted[index])) {
      counted++

      if (counted === digitsBeforeCaret) {
        return index + 1
      }
    }
  }

  return formatted.length
}
