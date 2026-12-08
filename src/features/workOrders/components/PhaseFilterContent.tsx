import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormGroup from '@mui/material/FormGroup'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../../../api/phasesApi'

interface PhaseFilterContentProps {
  phases: Phase[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

/** The content of the "Status" `ColumnFilter`: the shop's phases in their own order; none picked shows every order. */
export function PhaseFilterContent({ phases, selectedIds, onChange }: PhaseFilterContentProps) {
  const { t } = useTranslation()

  function toggle(id: string, checked: boolean) {
    onChange(checked ? [...selectedIds, id] : selectedIds.filter((selectedId) => selectedId !== id))
  }

  return (
    <Stack spacing={1}>
      <FormGroup>
        {phases.map((phase) => (
          <FormControlLabel
            key={phase.id}
            label={phase.name}
            control={
              <Checkbox
                size="small"
                checked={selectedIds.includes(phase.id)}
                onChange={(event) => toggle(phase.id, event.target.checked)}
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
