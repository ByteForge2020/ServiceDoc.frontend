import { AM, AZ, BY, KG, KZ, MD, RU, TJ, TM, UZ } from 'country-flag-icons/react/3x2'
import type { FlagComponent } from 'country-flag-icons/react/3x2'
import type { PlateCountry } from '../utils/plateMask'

/** The flags are inline SVG, so they stay sharp at any size. "None" has no flag. */
export const PLATE_FLAGS: Partial<Record<PlateCountry, FlagComponent>> = {
  Russia: RU,
  Belarus: BY,
  Kazakhstan: KZ,
  Uzbekistan: UZ,
  Kyrgyzstan: KG,
  Tajikistan: TJ,
  Armenia: AM,
  Azerbaijan: AZ,
  Moldova: MD,
  Turkmenistan: TM,
}
