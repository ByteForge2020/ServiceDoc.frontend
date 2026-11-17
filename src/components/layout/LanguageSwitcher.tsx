import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useTranslation } from 'react-i18next'

const LANGUAGES = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
] as const

/** A segmented choice, not two actions: the chosen language is tinted, so the page keeps a single solid (primary) button. */
export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={i18n.resolvedLanguage}
      // Clicking the chosen language reports null: it stays as it is.
      onChange={(_event, code: string | null) => {
        if (code) {
          void i18n.changeLanguage(code)
        }
      }}
      aria-label="Language"
    >
      {LANGUAGES.map((language) => (
        <ToggleButton key={language.code} value={language.code}>
          {language.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
