import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined'
import ViewListIcon from '@mui/icons-material/ViewList'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useTranslation } from 'react-i18next'
import type { WorkOrdersView } from '../workOrderFiltersSlice'

interface ViewToggleProps {
  value: WorkOrdersView
  onChange: (view: WorkOrdersView) => void
}

/** Two views of the same orders and filters. A segmented choice, so the page keeps a single solid button. */
export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const { t } = useTranslation()

  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      // Pressing the chosen view reports null: it stays as it is.
      onChange={(_event, view: WorkOrdersView | null) => {
        if (view) {
          onChange(view)
        }
      }}
      aria-label={t('workOrders.view.label')}
    >
      <ToggleButton value="list">
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ViewListIcon fontSize="small" />
          <span>{t('workOrders.view.list')}</span>
        </Stack>
      </ToggleButton>
      <ToggleButton value="board">
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ViewKanbanOutlinedIcon fontSize="small" />
          <span>{t('workOrders.view.board')}</span>
        </Stack>
      </ToggleButton>
    </ToggleButtonGroup>
  )
}
