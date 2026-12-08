import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { Phase } from '../../../api/phasesApi'
import { ColumnFilter } from '../../../components/filters/ColumnFilter'
import { DateRangeFilterContent } from '../../../components/filters/DateRangeFilterContent'
import { isDateFilterSet } from '../../../utils/dateRange'
import { COLUMN_WIDTH, HEADER_HEIGHT, TABLE_MIN_WIDTH, fullPageTableHeight } from '../tableLayout'
import type { WorkOrder } from '../types'
import type { WorkOrderFilters } from '../workOrderFilters'
import { PhaseFilterContent } from './PhaseFilterContent'
import { WorkOrderRow } from './WorkOrderRow'

const COLUMNS = 8

interface WorkOrdersTableProps {
  workOrders: WorkOrder[]
  pageSize: number
  filters: WorkOrderFilters
  phases: Phase[]
  zone: string
  onFiltersChange: (patch: Partial<WorkOrderFilters>) => void
  onClearAll: () => void
  /** The filter changed and the previous rows are still shown while the new ones load. */
  stale: boolean
  filtered: boolean
}

export function WorkOrdersTable({
  workOrders,
  pageSize,
  filters,
  phases,
  zone,
  onFiltersChange,
  onClearAll,
  stale,
  filtered,
}: WorkOrdersTableProps) {
  const { t } = useTranslation()

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      aria-busy={stale}
      sx={{
        borderRadius: '12px',
        minHeight: fullPageTableHeight(pageSize),
        opacity: stale ? 0.6 : 1,
        transition: 'opacity 150ms',
      }}
    >
      {/* Fixed layout: with the automatic one the columns resize to whatever rows the filter leaves, and the table jumps. */}
      <Table sx={{ tableLayout: 'fixed', minWidth: TABLE_MIN_WIDTH, '& td': { overflowWrap: 'anywhere' } }}>
        <TableHead>
          <TableRow sx={{ height: HEADER_HEIGHT }}>
            <TableCell sx={{ width: COLUMN_WIDTH.expand }} />
            <TableCell sx={{ width: COLUMN_WIDTH.number }}>{t('workOrders.table.orderNumber')}</TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.phase }}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <span>{t('workOrders.table.phase')}</span>
                <ColumnFilter column={t('workOrders.table.phase')} active={filters.phaseIds.length > 0}>
                  <PhaseFilterContent
                    phases={phases}
                    selectedIds={filters.phaseIds}
                    onChange={(phaseIds) => onFiltersChange({ phaseIds })}
                  />
                </ColumnFilter>
              </Stack>
            </TableCell>
            <TableCell>{t('workOrders.table.customer')}</TableCell>
            <TableCell>{t('workOrders.table.vehicle')}</TableCell>
            <TableCell>{t('workOrders.table.notes')}</TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.date }}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <span>{t('workOrders.table.opened')}</span>
                <ColumnFilter column={t('workOrders.table.opened')} active={isDateFilterSet(filters.opened)} width={320}>
                  <DateRangeFilterContent value={filters.opened} onChange={(opened) => onFiltersChange({ opened })} zone={zone} />
                </ColumnFilter>
              </Stack>
            </TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.date }}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                <span>{t('workOrders.table.closed')}</span>
                <ColumnFilter column={t('workOrders.table.closed')} active={isDateFilterSet(filters.closed)} width={320}>
                  <DateRangeFilterContent value={filters.closed} onChange={(closed) => onFiltersChange({ closed })} zone={zone} />
                </ColumnFilter>
              </Stack>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {workOrders.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMNS} align="center">
                <Stack spacing={1} sx={{ alignItems: 'center', py: 2 }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(filtered ? 'workOrders.noMatch' : 'workOrders.noWorkOrders')}
                  </Typography>
                  {filtered && (
                    <Button variant="text" onClick={onClearAll}>
                      {t('filters.clearAll')}
                    </Button>
                  )}
                </Stack>
              </TableCell>
            </TableRow>
          )}
          {workOrders.map((workOrder) => (
            <WorkOrderRow key={workOrder.id} workOrder={workOrder} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
