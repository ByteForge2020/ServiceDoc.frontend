import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../../../api/phasesApi'
import { DateRangeFilterContent } from '../../../components/filters/DateRangeFilterContent'
import { FilterChip } from '../../../components/filters/FilterChip'
import { NO_DATE_FILTER, formatDateFilter, isDateFilterSet } from '../../../utils/dateRange'
import { PhaseFilterContent } from '../components/PhaseFilterContent'
import { hasActiveFilters, type WorkOrderFilters } from '../workOrderFilters'

interface BoardFiltersProps {
  filters: WorkOrderFilters
  phases: Phase[]
  zone: string
  onChange: (patch: Partial<WorkOrderFilters>) => void
  onClearAll: () => void
  /** How many orders match, over all the lanes. */
  totalCount?: number
}

/**
 * The board has no table header to hang the filters on, so each one is a pill in the toolbar (the table's chips and its
 * header funnels in one). They are the same filters, so a view set up in the table is what the board shows, and back.
 */
export function BoardFilters({ filters, phases, zone, onChange, onClearAll, totalCount }: BoardFiltersProps) {
  const { t } = useTranslation()
  const phaseNames = phases.filter((phase) => filters.phaseIds.includes(phase.id)).map((phase) => phase.name)
  let phaseValue: string | undefined

  if (filters.phaseIds.length > 0) {
    phaseValue =
      phaseNames.length > 1
        ? t('filters.andMore', { first: phaseNames[0], count: phaseNames.length - 1 })
        : (phaseNames[0] ?? String(filters.phaseIds.length))
  }

  return (
    <Stack
      direction="row"
      sx={{ flex: 1, minWidth: 240, alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 1, minHeight: (theme) => theme.spacing(5) }}
    >
      <FilterChip label={t('workOrders.table.phase')} value={phaseValue} onClear={() => onChange({ phaseIds: [] })}>
        <PhaseFilterContent phases={phases} selectedIds={filters.phaseIds} onChange={(phaseIds) => onChange({ phaseIds })} />
      </FilterChip>

      <FilterChip
        label={t('workOrders.table.opened')}
        value={isDateFilterSet(filters.opened) ? formatDateFilter(filters.opened, t) : undefined}
        onClear={() => onChange({ opened: NO_DATE_FILTER })}
        width={320}
      >
        <DateRangeFilterContent value={filters.opened} onChange={(opened) => onChange({ opened })} zone={zone} />
      </FilterChip>

      <FilterChip
        label={t('workOrders.table.closed')}
        value={isDateFilterSet(filters.closed) ? formatDateFilter(filters.closed, t) : undefined}
        onClear={() => onChange({ closed: NO_DATE_FILTER })}
        width={320}
      >
        <DateRangeFilterContent value={filters.closed} onChange={(closed) => onChange({ closed })} zone={zone} />
      </FilterChip>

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
