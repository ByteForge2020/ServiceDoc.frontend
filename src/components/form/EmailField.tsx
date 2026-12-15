import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isValidEmail } from '../../utils/email'
import { FormTextField, type FormTextFieldProps } from './FormTextField'

type EmailFieldProps = Omit<FormTextFieldProps, 'type' | 'value'> & { value: string }

/**
 * An email input. A wrong address is flagged only while the field is not focused (it clears when the user comes back to
 * type and shows again when they leave); the form must not save it (`isValidEmail`). An error the form passes in wins.
 */
export function EmailField({ value, onFocus, onBlur, error, helperText, ...props }: EmailFieldProps) {
  const { t } = useTranslation()
  const [left, setLeft] = useState(false)
  const invalid = left && !isValidEmail(value)

  return (
    <FormTextField
      {...props}
      type="email"
      value={value}
      onFocus={(event) => {
        setLeft(false)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setLeft(true)
        onBlur?.(event)
      }}
      error={error || invalid}
      helperText={error ? helperText : invalid ? t('common.invalidEmail') : helperText}
      slotProps={{ ...props.slotProps, htmlInput: { autoComplete: 'email', ...props.slotProps?.htmlInput } }}
    />
  )
}
