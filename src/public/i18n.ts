import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ru from './locales/ru.json'

// Only this page's strings: the staff app's translations are several times larger and none of it is read here. Nothing is
// remembered between visits; the page switches to the shop's language as soon as the order arrives.
void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, ru: { translation: ru } },
    fallbackLng: 'ru',
    supportedLngs: ['en', 'ru'],
    interpolation: { escapeValue: false },
    detection: { order: ['navigator'], caches: [] },
  })

export default i18n
