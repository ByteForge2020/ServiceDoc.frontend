import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../../../api/phasesApi'
import { CheckboxFilterContent } from '../../../components/filters/CheckboxFilterContent'
import { DateRangeFilterContent } from '../../../components/filters/DateRangeFilterContent'
import { FilterChip } from '../../../components/filters/FilterChip'
import { selectionLabel } from '../../../components/filters/selectionLabel'
import { NO_DATE_FILTER, formatDateFilter, isDateFilterSet } from '../../../utils/dateRange'
import { technicianDisplayName } from '../../jobs/technicianUtils'
import { useTeamMembersQuery } from '../../settings/teamMembers/queries'
import { hasActiveFilters, type WorkOrderFilters } from '../workOrderFilters'

interface FilterBarProps {
  filters: WorkOrderFilters
  phases: Phase[]
  zone: string
  onChange: (patch: Partial<WorkOrderFilters>) => void
  onClearAll: () => void
  /** How many orders match, over all the lanes. */
  totalCount?: number
}

/**
 * The filters of both views, one pill each, so switching the view changes nothing in the toolbar and a view set up in the
 * list is what the board shows, and back. Off a pill reads "Opened ⌄"; on it turns blue with its value and a cross.
 */
export function FilterBar({ filters, phases, zone, onChange, onClearAll, totalCount }: FilterBarProps) {
  const { t } = useTranslation()
  const { data: members = [] } = useTeamMembersQuery()
  const phaseOptions = phases.map((phase) => ({ id: phase.id, label: phase.name }))
  const responsibleOptions = members.map((member) => ({ id: member.id, label: technicianDisplayName(member) }))
  const phaseValue = selectionLabel(phaseOptions, filters.phaseIds, t)
  const responsibleValue = selectionLabel(responsibleOptions, filters.responsibleIds, t)

  return (
    <Stack
      direction="row"
      sx={{ flex: 1, minWidth: 240, alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 1, minHeight: (theme) => theme.spacing(4.75) }}
    >
      <FilterChip label={t('workOrders.table.phase')} value={phaseValue} onClear={() => onChange({ phaseIds: [] })}>
        <CheckboxFilterContent
          options={phaseOptions}
          selectedIds={filters.phaseIds}
          onChange={(phaseIds) => onChange({ phaseIds })}
        />
      </FilterChip>

      <FilterChip
        label={t('workOrders.table.opened')}
        value={isDateFilterSet(filters.opened) ? formatDateFilter(filters.opened, t) : undefined}
        onClear={() => onChange({ opened: NO_DATE_FILTER })}
        width={320}
        fitContent
      >
        <DateRangeFilterContent value={filters.opened} onChange={(opened) => onChange({ opened })} zone={zone} />
      </FilterChip>

      <FilterChip
        label={t('workOrders.table.responsible')}
        value={responsibleValue}
        onClear={() => onChange({ responsibleIds: [] })}
      >
        <CheckboxFilterContent
          options={responsibleOptions}
          selectedIds={filters.responsibleIds}
          onChange={(responsibleIds) => onChange({ responsibleIds })}
        />
      </FilterChip>

      {hasActiveFilters(filters) && (
        // As high as the pills beside it, so its hover face lines up with them (a small text button is 32px).
        <Button variant="text" onClick={onClearAll} sx={{ height: 38 }}>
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
