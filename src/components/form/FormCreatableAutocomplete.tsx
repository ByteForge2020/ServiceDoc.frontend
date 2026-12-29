import { useState, type ReactNode } from 'react'
import AddIcon from '@mui/icons-material/Add'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import { FormTextField } from './FormTextField'

export interface CreatableOption {
  id: string
  label: string
}

interface CreateOption extends CreatableOption {
  isCreateOption: true
}

type Option = CreatableOption | CreateOption

const CREATE_OPTION_ID = '__create__'

const filter = createFilterOptions<Option>()

interface FormCreatableAutocompleteProps {
  label: string
  placeholder?: string
  /** Replaces `placeholder` while the list is open: the field is then a search box, not a pick. */
  openPlaceholder?: string
  value: CreatableOption | null
  options: CreatableOption[]
  loading?: boolean
  creating?: boolean
  disabled?: boolean
  /** An emblem or avatar before the option's text, in the list and in the field once it is picked. */
  renderLeading?: (option: CreatableOption) => ReactNode
  onChange: (option: CreatableOption | null) => void
  /** The most characters a new name takes. */
  maxLength?: number
  /** Without it the field only picks from `options`: no "Create" row, a typed name that matches nothing finds nothing. */
  onCreate?: (name: string) => void
}

export function FormCreatableAutocomplete({
  label,
  placeholder,
  openPlaceholder,
  value,
  options,
  loading,
  creating,
  disabled,
  renderLeading,
  maxLength,
  onChange,
  onCreate,
}: FormCreatableAutocompleteProps) {
  const { t } = useTranslation()
  const [inputValue, setInputValue] = useState('')
  const [open, setOpen] = useState(false)

  return (
    <Autocomplete<Option, false, false, false>
      value={value}
      onChange={(_event, newValue) => {
        if (!newValue) {
          onChange(null)
          return
        }
        if ('isCreateOption' in newValue) {
          onCreate?.(newValue.label)
          return
        }
        onChange(newValue)
      }}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      inputValue={inputValue}
      onInputChange={(_event, newInputValue) => setInputValue(newInputValue)}
      options={options}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      filterOptions={(opts, params) => {
        const filtered = filter(opts, params)
        const trimmed = params.inputValue.trim()
        const hasExactMatch = opts.some((o) => o.label.toLowerCase() === trimmed.toLowerCase())

        if (onCreate && trimmed.length > 0 && !hasExactMatch) {
          filtered.push({ id: CREATE_OPTION_ID, label: trimmed, isCreateOption: true })
        }

        return filtered
      }}
      renderOption={(props, option) =>
        'isCreateOption' in option ? (
          <li {...props} key={CREATE_OPTION_ID}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main' }}>
              <AddIcon fontSize="small" />
              <span>{t('common.createOption', { name: option.label })}</span>
            </Stack>
          </li>
        ) : (
          <li {...props} key={option.id}>
            {renderLeading ? (
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                {renderLeading(option)}
                <span>{option.label}</span>
              </Stack>
            ) : (
              option.label
            )}
          </li>
        )
      }
      noOptionsText={t('common.noOptions')}
      disabled={disabled}
      loading={loading || creating}
      fullWidth
      sx={{ flex: 1, minWidth: 0 }}
      renderInput={(params) => (
        <FormTextField
          {...params}
          label={label}
          placeholder={open && openPlaceholder ? openPlaceholder : placeholder}
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, maxLength },
            input: {
              ...params.slotProps.input,
              startAdornment:
                renderLeading && value ? (
                  <InputAdornment position="start">{renderLeading(value)}</InputAdornment>
                ) : (
                  params.slotProps.input.startAdornment
                ),
              endAdornment: (
                <>
                  {(loading || creating) && <CircularProgress color="inherit" size={16} />}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  )
}
