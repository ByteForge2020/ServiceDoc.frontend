import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * The customer's page is written in the shop's language, not the browser's: the shop's culture ("ru-RU") is cut to the
 * language the translations are kept in.
 */
export function usePublicOrderLanguage(languageCode: string | undefined) {
  const { i18n } = useTranslation()
  const language = languageCode?.split('-')[0].toLowerCase()

  useEffect(() => {
    if (language && i18n.resolvedLanguage !== language && i18n.options.supportedLngs !== false && i18n.options.supportedLngs?.includes(language)) {
      void i18n.changeLanguage(language)
    }
  }, [language, i18n])

  useEffect(() => {
    if (language) {
      document.documentElement.lang = language
    }
  }, [language])
}

export function usePublicPageTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
