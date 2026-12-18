import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

const NBSP = '\u00A0'

/** "1 221,00 р.": two decimals and the shop's currency, a non-breaking space keeping the unit with its number. */
export function useFormatMoney() {
  const { t, i18n } = useTranslation()

  return useCallback(
    (value: number) =>
      `${value.toLocaleString(i18n.language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${NBSP}${t('estimate.currencyShort')}`,
    [i18n.language, t],
  )
}
