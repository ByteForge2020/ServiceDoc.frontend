/** The country whose plate the mask follows. `None` turns the mask off: the plate is typed freely. */
export type PlateCountry =
  | 'Russia'
  | 'Belarus'
  | 'Kazakhstan'
  | 'Uzbekistan'
  | 'Kyrgyzstan'
  | 'Tajikistan'
  | 'Armenia'
  | 'Azerbaijan'
  | 'Moldova'
  | 'Turkmenistan'
  | 'None'

export const DEFAULT_PLATE_COUNTRY: PlateCountry = 'Russia'

/** The part of a plate that names the region of the car: it has its own place on the plate, or ends the number. */
interface PlateRegion {
  at: 'start' | 'end'
  /** How many places of the mask the region takes (Russia's: two digits, three for the newer regions). */
  slots: number
  /** On the plate the region stands in a cell of its own, ruled off from the number; otherwise it is the tail of the number. */
  cell: boolean
  /** What stands in the region's place while it is not filled in. */
  empty: string
}

interface PlateCountryInfo {
  /** `A` is a letter, `9` a digit, anything else is written as is once a character follows it. `null`: no mask. */
  mask: string | null
  region: PlateRegion | null
  /** The mask of the number without a region that has a cell of its own. */
  mainMask: string | null
  /** The country mark printed on the plate, under the flag (on a Russian one it stands beside it). */
  code: string
  /** Where the flag file comes from. */
  iso: string | null
  /** The alphabet of the letters: Russian plates use twelve Cyrillic ones, the others Latin. */
  letters: 'latin' | 'cyrillic'
}

// Russia's region is two digits, three for the newer ones: the mask holds three and nothing makes the region obligatory.
const PLATE_COUNTRIES: Record<PlateCountry, PlateCountryInfo> = {
  Russia: {
    mask: 'A999AA 999',
    region: { at: 'end', slots: 3, cell: true, empty: '––' },
    mainMask: 'A999AA',
    code: 'RUS',
    iso: 'RU',
    letters: 'cyrillic',
  },
  Belarus: { mask: '9999 AA-9', region: { at: 'end', slots: 1, cell: false, empty: '–' }, mainMask: null, code: 'BY', iso: 'BY', letters: 'latin' },
  Kazakhstan: {
    mask: '999 AAA 99',
    region: { at: 'end', slots: 2, cell: true, empty: '––' },
    mainMask: '999 AAA',
    code: 'KZ',
    iso: 'KZ',
    letters: 'latin',
  },
  Uzbekistan: {
    mask: '99 A 999 AA',
    region: { at: 'start', slots: 2, cell: true, empty: '––' },
    mainMask: 'A 999 AA',
    code: 'UZ',
    iso: 'UZ',
    letters: 'latin',
  },
  Kyrgyzstan: {
    mask: '99 KG 999 AAA',
    region: { at: 'start', slots: 2, cell: true, empty: '––' },
    mainMask: '999 AAA',
    code: 'KG',
    iso: 'KG',
    letters: 'latin',
  },
  Tajikistan: { mask: '9999 AA 99', region: { at: 'end', slots: 2, cell: false, empty: '––' }, mainMask: null, code: 'TJ', iso: 'TJ', letters: 'latin' },
  Armenia: { mask: '99 AA 999', region: null, mainMask: null, code: 'AM', iso: 'AM', letters: 'latin' },
  Azerbaijan: { mask: '99-AA-999', region: null, mainMask: null, code: 'AZ', iso: 'AZ', letters: 'latin' },
  Moldova: { mask: 'AAA 999', region: null, mainMask: null, code: 'MD', iso: 'MD', letters: 'latin' },
  Turkmenistan: { mask: 'AA 9999 AA', region: null, mainMask: null, code: 'TM', iso: 'TM', letters: 'latin' },
  None: { mask: null, region: null, mainMask: null, code: '', iso: null, letters: 'latin' },
}

export const PLATE_COUNTRY_KEYS = Object.keys(PLATE_COUNTRIES) as PlateCountry[]

export function plateCountryInfo(country: PlateCountry): PlateCountryInfo {
  return PLATE_COUNTRIES[country]
}

// The twelve letters that exist in both alphabets are kept in the country's own (Cyrillic for Russia, Latin for the others): a
// letter typed in the other alphabet is stored as its twin, so the same plate is always the same string. Other letters stay as typed.
const CYRILLIC_TO_LATIN: Record<string, string> = {
  А: 'A',
  В: 'B',
  Е: 'E',
  К: 'K',
  М: 'M',
  Н: 'H',
  О: 'O',
  Р: 'P',
  С: 'C',
  Т: 'T',
  У: 'Y',
  Х: 'X',
}

const LATIN_TO_CYRILLIC: Record<string, string> = Object.fromEntries(
  Object.entries(CYRILLIC_TO_LATIN).map(([cyrillic, latin]) => [latin, cyrillic]),
)

function significantChars(raw: string, letters: 'latin' | 'cyrillic'): string[] {
  const twins = letters === 'latin' ? CYRILLIC_TO_LATIN : LATIN_TO_CYRILLIC

  return [...raw.toUpperCase()].map((char) => twins[char] ?? char).filter((char) => /[\p{L}\p{Nd}]/u.test(char))
}

// Any letter fits a place for a letter: the mask shapes the plate, it does not check which letters a country issues.
const isLetter = (char: string) => /^\p{L}$/u.test(char)
const isDigit = (char: string) => /^[0-9]$/.test(char)

export interface FormattedPlate {
  text: string
  /** Characters of the input that found no place in the mask. */
  dropped: number
  /** Where the text ends after each character that fills a place of the mask, for the caret. */
  placeEnds: number[]
}

/** The plate as far as the characters go: separators appear only once something follows them, so nothing is left to delete. */
export function formatPlate(raw: string, country: PlateCountry): FormattedPlate {
  const { mask, letters } = PLATE_COUNTRIES[country]

  return mask === null ? { text: raw, dropped: 0, placeEnds: [] } : applyMask(raw, mask, letters)
}

function applyMask(raw: string, mask: string, letters: 'latin' | 'cyrillic'): FormattedPlate {
  const chars = significantChars(raw, letters)

  let text = ''
  let pending = ''
  let position = 0
  let dropped = 0
  const placeEnds: number[] = []

  for (const symbol of mask) {
    const isPlace = symbol === 'A' || symbol === '9'

    if (!isPlace) {
      pending += symbol
      // A letter that belongs to the mask itself ("KG") is not the user's: skip it when a formatted plate is read back.
      if (chars[position] === symbol) {
        position++
      }
      continue
    }

    const matches = symbol === 'A' ? isLetter : isDigit
    let next = position

    while (next < chars.length && !matches(chars[next])) {
      next++
    }

    if (next === chars.length) {
      break
    }

    dropped += next - position
    text += pending + chars[next]
    pending = ''
    placeEnds.push(text.length)
    position = next + 1
  }

  return { text, dropped: dropped + (chars.length - position), placeEnds }
}

/** A saved plate that the chosen mask cannot hold (typed freely before, or longer than the mask). An empty one fits. */
export function isPlateFitting(value: string, country: PlateCountry): boolean {
  return PLATE_COUNTRIES[country].mask === null || formatPlate(value, country).dropped === 0
}

export function platePlaceholder(country: PlateCountry): string | null {
  const { mask, letters } = PLATE_COUNTRIES[country]

  return mask?.replace(/9/g, '0').replace(/A/g, letters === 'cyrillic' ? LATIN_TO_CYRILLIC.A : 'A') ?? null
}

export interface PlateParts {
  /** The number as it stands on the plate. Where the region is the tail of the number, it is in here. */
  main: string
  /** The region that has a cell of its own on the plate; dashes while it is not filled in. `null`: the country has no such cell. */
  region: string | null
}

const countSlots = (mask: string) => [...mask].filter((symbol) => symbol === 'A' || symbol === '9').length

/** A plate cut into what is drawn apart, or `null` when it is not drawn by a country's rules (free text, or too long for the mask). */
export function plateParts(value: string, country: PlateCountry): PlateParts | null {
  const { mask, region, mainMask, letters } = PLATE_COUNTRIES[country]

  if (mask === null || !isPlateFitting(value, country)) {
    return null
  }

  const { text, placeEnds } = formatPlate(value, country)

  if (region === null) {
    return { main: text, region: null }
  }

  const total = countSlots(mask)
  const filled = placeEnds.map((end) => text.charAt(end - 1))
  const regionStart = region.at === 'start' ? 0 : total - region.slots

  if (!region.cell || mainMask === null) {
    if (filled.length !== regionStart) {
      return { main: text, region: null }
    }

    // A literal of the mask stands before the region ("-" in "1234 AB-5"): it is written with the dashes too.
    const slotIndexes = [...mask].flatMap((symbol, index) => (symbol === 'A' || symbol === '9' ? [index] : []))
    const before = mask.slice(slotIndexes[regionStart - 1] + 1, slotIndexes[regionStart]).replace(/[A9]/g, '')

    return { main: `${text}${before}${region.empty}`, region: null }
  }

  const regionChars = region.at === 'start' ? filled.slice(0, region.slots) : filled.slice(regionStart)
  const mainChars = region.at === 'start' ? filled.slice(region.slots) : filled.slice(0, regionStart)

  return {
    main: applyMask(mainChars.join(''), mainMask, letters).text,
    region: regionChars.join('') || region.empty,
  }
}
