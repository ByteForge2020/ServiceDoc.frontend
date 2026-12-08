import { useId, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export interface FormSelectOption<T extends string | number> {
  value: T
  label: string
  /** Shown (e.g. as the current value) but cannot be picked. */
  disabled?: boolean
  /** Decoration before the label, in the menu and in the closed field (e.g. a brand emblem). */
  leading?: ReactNode
}

function OptionContent({ option }: { option: FormSelectOption<string | number> }) {
  if (!option.leading) return <>{option.label}</>
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
      {option.leading}
      <span>{option.label}</span>
    </Stack>
  )
}

export interface FormSelectProps<T extends string | number> {
  label: string
  placeholder?: string
  value: T | ''
  onChange: (value: T | '') => void
  options: FormSelectOption<T>[]
  disabled?: boolean
  required?: boolean
  id?: string
}

export function FormSelect<T extends string | number>({
  label,
  placeholder,
  value,
  onChange,
  options,
  disabled,
  required,
  id,
}: FormSelectProps<T>) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  function handleChange(event: SelectChangeEvent<T | ''>) {
    onChange(event.target.value as T | '')
  }

  return (
    <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" component="label" htmlFor={selectId} sx={{ fontWeight: 600, color: 'text.primary' }}>
        {label}
        {required && (
          <Box component="span" sx={{ color: 'error.main' }}>
            {' *'}
          </Box>
        )}
      </Typography>
      <Select<T | ''>
        id={selectId}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        displayEmpty
        fullWidth
        renderValue={(selected) => {
          if (selected === '') {
            return (
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {placeholder}
              </Box>
            )
          }
          const selectedOption = options.find((option) => option.value === selected)
          return selectedOption ? <OptionContent option={selectedOption} /> : ''
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            <OptionContent option={option} />
          </MenuItem>
        ))}
      </Select>
    </Stack>
  )
}
