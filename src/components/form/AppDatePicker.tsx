import { useId } from 'react'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import type { DateTime } from 'luxon'

export interface AppDatePickerProps {
  label?: string
  value: DateTime | null
  onChange: (value: DateTime | null) => void
  required?: boolean
  disabled?: boolean
  id?: string
  /** The written form of the date, in Luxon tokens; defaults to the short "20/11/26". */
  format?: string
  /** The field's name when it has no `label` of its own (a group label above a date and a time stands for both). */
  ariaLabel?: string
}

export function AppDatePicker({
  label,
  value,
  onChange,
  required,
  disabled,
  id,
  format = 'dd/MM/yy',
  ariaLabel,
}: AppDatePickerProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
      {label && (
        <Typography variant="subtitle2" component="label" htmlFor={inputId} sx={{ color: 'text.primary' }}>
          {label}
          {required && (
            <Box component="span" sx={{ color: 'error.main' }}>
              {' *'}
            </Box>
          )}
        </Typography>
      )}
      <DatePicker
        value={value}
        onChange={onChange}
        disabled={disabled}
        format={format}
        slotProps={{
          textField: {
            id: inputId,
            variant: 'outlined',
            fullWidth: true,
            required,
            slotProps: ariaLabel ? { htmlInput: { 'aria-label': ariaLabel } } : undefined,
          },
          // The same small, quiet icon as the clock of `AppTimeField` beside it.
          openPickerButton: { size: 'small' },
          openPickerIcon: { fontSize: 'small' },
        }}
      />
    </Stack>
  )
}
