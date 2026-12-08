import CancelIcon from '@mui/icons-material/Cancel'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../../../api/phasesApi'
import { NO_DATE_FILTER, formatDateFilter, isDateFilterSet } from '../../../utils/dateRange'
import { hasActiveFilters, type WorkOrderFilters } from '../workOrderFilters'

interface ActiveFilterChipsProps {
  filters: WorkOrderFilters
  phases: Phase[]
  onChange: (patch: Partial<WorkOrderFilters>) => void
  onClearAll: () => void
  /** How many orders match; shown at the right end of the row. */
  totalCount?: number
}

/**
 * What is filtering the list, one removable chip per filter, so a filter set in a column header is still seen when its
 * popover is closed. Search is not a chip: its words are in the search box. It sits in the toolbar beside the search, at
 * its fixed height (with the count of orders always shown), so the table does not jump when the first filter is set.
 */
export function ActiveFilterChips({ filters, phases, onChange, onClearAll, totalCount }: ActiveFilterChipsProps) {
  const { t } = useTranslation()

  const phaseNames = phases.filter((phase) => filters.phaseIds.includes(phase.id)).map((phase) => phase.name)
  const chips: { key: string; label: string; remove: () => void }[] = []

  if (filters.phaseIds.length > 0) {
    const value =
      phaseNames.length > 1
        ? t('filters.andMore', { first: phaseNames[0], count: phaseNames.length - 1 })
        : (phaseNames[0] ?? String(filters.phaseIds.length))

    chips.push({ key: 'phase', label: t('workOrders.filters.statusChip', { value }), remove: () => onChange({ phaseIds: [] }) })
  }

  if (isDateFilterSet(filters.opened)) {
    chips.push({
      key: 'opened',
      label: t('workOrders.filters.openedChip', { value: formatDateFilter(filters.opened, t) }),
      remove: () => onChange({ opened: NO_DATE_FILTER }),
    })
  }

  if (isDateFilterSet(filters.closed)) {
    chips.push({
      key: 'closed',
      label: t('workOrders.filters.closedChip', { value: formatDateFilter(filters.closed, t) }),
      remove: () => onChange({ closed: NO_DATE_FILTER }),
    })
  }

  return (
    <Stack
      direction="row"
      sx={{ flex: 1, minWidth: 240, alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 1, minHeight: (theme) => theme.spacing(5) }}
    >
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          label={chip.label}
          onDelete={chip.remove}
          deleteIcon={<CancelIcon aria-label={t('filters.removeChip', { name: chip.label })} />}
        />
      ))}

      {hasActiveFilters(filters) && (
        <Button variant="text" size="small" onClick={onClearAll}>
          {t('filters.clearAll')}
        </Button>
      )}

      {totalCount !== undefined && (
        <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', ml: 'auto' }}>
          {t('filters.found', { count: totalCount })}
        </Typography>
      )}
    </Stack>
  )
}
