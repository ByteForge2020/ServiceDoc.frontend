import { useId } from 'react'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { FormSelectOption } from './FormSelect'

export interface FormMultiSelectProps<T extends string | number> {
  label: string
  placeholder?: string
  values: T[]
  onChange: (values: T[]) => void
  options: FormSelectOption<T>[]
  disabled?: boolean
  id?: string
}

/** `FormSelect` that takes several options: the picked ones are shown as chips that can be taken off one by one. */
export function FormMultiSelect<T extends string | number>({
  label,
  placeholder,
  values,
  onChange,
  options,
  disabled,
  id,
}: FormMultiSelectProps<T>) {
  const generatedId = useId()
  const selectId = id ?? generatedId

  function handleChange(event: SelectChangeEvent<T[]>) {
    const next = event.target.value
    onChange(typeof next === 'string' ? (next.split(',') as T[]) : next)
  }

  return (
    <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" component="label" htmlFor={selectId} sx={{ fontWeight: 600, color: 'text.primary' }}>
        {label}
      </Typography>
      <Select<T[]>
        multiple
        id={selectId}
        value={values}
        onChange={handleChange}
        disabled={disabled}
        displayEmpty
        fullWidth
        renderValue={(selected) => {
          if (selected.length === 0) {
            return (
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {placeholder}
              </Box>
            )
          }
          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map((value) => (
                <Chip
                  key={value}
                  size="small"
                  label={options.find((option) => option.value === value)?.label ?? ''}
                  // The press must not open the list: the chip's cross takes it off instead.
                  onMouseDown={(event) => event.stopPropagation()}
                  onDelete={() => onChange(values.filter((item) => item !== value))}
                />
              ))}
            </Box>
          )
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            <Checkbox size="small" checked={values.includes(option.value)} tabIndex={-1} disableRipple sx={{ p: 0.5, mr: 1 }} />
            <ListItemText primary={option.label} />
          </MenuItem>
        ))}
      </Select>
    </Stack>
  )
}
