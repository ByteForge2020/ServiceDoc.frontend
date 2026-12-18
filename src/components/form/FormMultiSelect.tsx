import { useId } from 'react'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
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

/**
 * `FormSelect` that takes several options (ticked in the list). The field keeps one line whatever is picked, as the filters
 * do: the first pick and how many more ("Артем Админ +1").
 */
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
    <Stack spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="subtitle2" component="label" htmlFor={selectId} sx={{ color: 'text.primary' }}>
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
              <Box component="span" sx={{ color: 'text.secondary' }}>
                {placeholder}
              </Box>
            )
          }
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Typography variant="inherit" noWrap>
                {options.find((option) => option.value === selected[0])?.label ?? ''}
              </Typography>
              {selected.length > 1 && (
                <Typography variant="inherit" sx={{ color: 'text.secondary', flexShrink: 0 }}>
                  {`+${selected.length - 1}`}
                </Typography>
              )}
            </Box>
          )
        }}
      >
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            <Checkbox size="small" checked={values.includes(option.value)} tabIndex={-1} disableRipple sx={{ mr: 1 }} />
            <ListItemText primary={option.label} />
          </MenuItem>
        ))}
      </Select>
    </Stack>
  )
}
