import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { CheckboxFilterContent } from '../../../components/filters/CheckboxFilterContent'
import { FilterChip } from '../../../components/filters/FilterChip'
import { SingleSelectFilterContent } from '../../../components/filters/SingleSelectFilterContent'
import { selectionLabel } from '../../../components/filters/selectionLabel'
import { PriorityDot } from '../../../components/PriorityDot'
import type { VehicleFilterOptions, VehiclePrioritySummary } from '../types'
import { hasActiveVehicleFilters, type VehicleFilters } from '../vehicleFilters'

interface VehicleFilterBarProps {
  filters: VehicleFilters
  summary: VehiclePrioritySummary[]
  options: VehicleFilterOptions | undefined
  onChange: (patch: Partial<VehicleFilters>) => void
  onClearAll: () => void
  totalCount?: number
}

/** The filters of the vehicles list, one pill each. The models offered follow the makes picked: nothing picked offers them all. */
export function VehicleFilterBar({ filters, summary, options, onChange, onClearAll, totalCount }: VehicleFilterBarProps) {
  const { t } = useTranslation()

  const priorityOptions = summary.map((item) => ({
    id: item.key,
    label: item.name ?? t('vehicles.noPriority'),
    count: item.count,
    adornment: item.colorKey ? (
      <PriorityDot colorKey={item.colorKey} />
    ) : (
      <Box
        component="span"
        sx={{ display: 'block', width: 16, height: 16, borderRadius: '50%', border: 2, borderColor: 'text.disabled' }}
      />
    ),
  }))
  const brandOptions = (options?.brands ?? []).map((brand) => ({ id: brand.id, label: brand.name }))
  const modelOptions = (options?.models ?? [])
    .filter((model) => filters.brandIds.length === 0 || filters.brandIds.includes(model.brandId))
    .map((model) => ({ id: model.id, label: model.name }))
  const priorityValue = priorityOptions.find((option) => option.id === filters.priority)?.label

  return (
    <Stack
      direction="row"
      sx={{ flex: 1, minWidth: 240, alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 1, minHeight: (theme) => theme.spacing(4.75) }}
    >
      <FilterChip label={t('vehicles.table.priority')} value={priorityValue} onClear={() => onChange({ priority: undefined })}>
        <SingleSelectFilterContent
          options={priorityOptions}
          selectedId={filters.priority}
          onChange={(priority) => onChange({ priority })}
        />
      </FilterChip>

      <FilterChip
        label={t('vehicles.filters.brand')}
        value={selectionLabel(brandOptions, filters.brandIds, t)}
        onClear={() => onChange({ brandIds: [] })}
      >
        <CheckboxFilterContent
          options={brandOptions}
          selectedIds={filters.brandIds}
          onChange={(brandIds) => onChange({ brandIds })}
        />
      </FilterChip>

      <FilterChip
        label={t('vehicles.filters.model')}
        value={selectionLabel(modelOptions, filters.modelIds, t)}
        onClear={() => onChange({ modelIds: [] })}
      >
        <CheckboxFilterContent
          options={modelOptions}
          selectedIds={filters.modelIds}
          onChange={(modelIds) => onChange({ modelIds })}
        />
      </FilterChip>

      {hasActiveVehicleFilters(filters) && (
        // As high as the pills beside it, so its hover face lines up with them (a small text button is 32px).
        <Button variant="text" onClick={onClearAll} sx={{ height: 38 }}>
          {t('filters.clearAll')}
        </Button>
      )}

      {totalCount !== undefined && (
        <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap', ml: 'auto' }}>
          {t('vehicles.found', { count: totalCount })}
        </Typography>
      )}
    </Stack>
  )
}
