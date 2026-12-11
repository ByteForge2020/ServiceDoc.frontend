import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'

export interface CheckboxFilterOption {
  id: string
  label: string
}

interface CheckboxFilterContentProps {
  options: CheckboxFilterOption[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

/** The content of a `FilterChip` that picks any number of options; none picked means the filter is off. */
export function CheckboxFilterContent({ options, selectedIds, onChange }: CheckboxFilterContentProps) {
  const { t } = useTranslation()

  function toggle(id: string, checked: boolean) {
    onChange(checked ? [...selectedIds, id] : selectedIds.filter((selectedId) => selectedId !== id))
  }

  return (
    <Stack spacing={1}>
      <FormGroup>
        {options.map((option) => (
          <FormControlLabel
            key={option.id}
            label={option.label}
            control={
              <Checkbox
                size="small"
                checked={selectedIds.includes(option.id)}
                onChange={(event) => toggle(option.id, event.target.checked)}
              />
            }
          />
        ))}
      </FormGroup>

      <Button
        variant="text"
        disabled={selectedIds.length === 0}
        onClick={() => onChange([])}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('filters.reset')}
      </Button>
    </Stack>
  )
}
