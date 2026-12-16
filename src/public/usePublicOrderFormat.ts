import { useCallback, useMemo } from 'react'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'

/** Money and dates for the customer's page, in the shop's time zone and the page's language. */
export function usePublicOrderFormat(timeZoneId: string | undefined) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language

  const money = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [locale])
  const plain = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale])

  // Non-breaking, so the currency never wraps away from its amount on a narrow screen.
  const formatMoney = useCallback((value: number) => `${money.format(value)}\u00A0${t('publicOrder.currencyShort')}`, [money, t])
  const formatNumber = useCallback((value: number) => plain.format(value), [plain])

  const formatDate = useCallback(
    (iso: string, withTime = true) =>
      DateTime.fromISO(iso, { zone: 'utc' })
        .setZone(timeZoneId ?? 'utc')
        .setLocale(locale)
        .toLocaleString(
          withTime
            ? { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }
            : { day: 'numeric', month: 'long', year: 'numeric' },
        ),
    [timeZoneId, locale],
  )

  return { formatMoney, formatNumber, formatDate }
}
