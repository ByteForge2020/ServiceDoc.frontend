import { useId, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import type { SxProps, Theme } from '@mui/material/styles'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

export interface FormSelectOption<T extends string | number> {
  value: T
  label: string
  /** Shown (e.g. as the current value) but cannot be picked. */
  disabled?: boolean
  /** Decoration before the label, in the menu and in the closed field (e.g. a brand emblem). */
  leading?: ReactNode
  /** Shown in the menu and in the closed field instead of the label (e.g. a flag with its code). The label stays the plain text. */
  content?: ReactNode
}

function OptionContent({ option }: { option: FormSelectOption<string | number> }) {
  if (option.content) return <>{option.content}</>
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
  /** For a select that sits beside another field and is not to share the row equally. */
  sx?: SxProps<Theme>
  /** For a select whose options are taller than a line of text. */
  selectSx?: SxProps<Theme>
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
  sx,
  selectSx,
}: FormSelectProps<T>) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  function handleChange(event: SelectChangeEvent<T | ''>) {
    onChange(event.target.value as T | '')
  }

  return (
    <Stack spacing={1} sx={[{ flex: 1, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="subtitle2" component="label" htmlFor={selectId} sx={{ color: 'text.primary' }}>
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
        sx={selectSx}
        renderValue={(selected) => {
          if (selected === '') {
            return (
              <Box component="span" sx={{ color: 'text.secondary' }}>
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
