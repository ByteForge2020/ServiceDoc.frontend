import { useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useShopCountry } from '../../app/shop/useShopCountry'
import { caretPosition, formatPhone, isCompletePhone, nationalDigits, normalizePhone, phonePlaceholder } from '../../utils/phoneMask'
import { FormTextField, type FormTextFieldProps } from './FormTextField'

type PhoneFieldProps = Omit<FormTextFieldProps, 'value' | 'onChange' | 'type'> & {
  /** The saved form of the number: "+79991234567", or empty. */
  value: string
  onChange: (value: string) => void
}

/**
 * A phone input that shows the mask of the shop's country (set in the admin panel) but keeps the plain number with its
 * country code. A number that is started and not finished is flagged only while the field is not focused (it
 * clears when the user comes back to type and shows again when they leave); the form must not save it.
 */
export function PhoneField({ value, onChange, onFocus, onBlur, placeholder, slotProps, ...props }: PhoneFieldProps) {
  const { t } = useTranslation()
  const country = useShopCountry()
  const [left, setLeft] = useState(false)
  const incomplete = left && !isCompletePhone(value)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const raw = input.value
    const digitsBeforeCaret = nationalDigits(raw.slice(0, input.selectionStart ?? raw.length), country).length
    const caret = caretPosition(formatPhone(raw, country), digitsBeforeCaret, country)

    onChange(normalizePhone(raw, country))
    // The text is rewritten, which would throw the caret to the end: an edit in the middle keeps its place.
    requestAnimationFrame(() => input.setSelectionRange(caret, caret))
  }

  return (
    <FormTextField
      {...props}
      value={formatPhone(value, country)}
      onChange={handleChange}
      onFocus={(event) => {
        setLeft(false)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setLeft(true)
        onBlur?.(event)
      }}
      placeholder={placeholder ?? phonePlaceholder(country)}
      error={props.error || incomplete}
      helperText={incomplete ? t('customerInformation.phoneIncomplete') : props.helperText}
      slotProps={{ ...slotProps, htmlInput: { inputMode: 'tel', autoComplete: 'tel', ...slotProps?.htmlInput } }}
    />
  )
}
