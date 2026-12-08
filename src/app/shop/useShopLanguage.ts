import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useShopSettingsQuery } from './queries'

/**
 * Shows the signed-in app in the shop's language. There is no switch for it in the app: the language belongs to the shop
 * (it is set in the admin panel), so every employee sees the same one. The last language is remembered by the browser, so
 * the next visit starts in it before the shop's settings arrive.
 */
export function useShopLanguage() {
  const { i18n } = useTranslation()
  const { data } = useShopSettingsQuery()
  // The server sends a culture ("ru-RU"); the translations are per language ("ru").
  const language = data?.languageCode?.split('-')[0].toLowerCase()

  useEffect(() => {
    if (language && i18n.resolvedLanguage !== language && i18n.options.supportedLngs !== false && i18n.options.supportedLngs?.includes(language)) {
      void i18n.changeLanguage(language)
    }
  }, [language, i18n])
}
