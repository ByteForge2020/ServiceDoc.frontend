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
import { technicianDisplayName } from '../../jobs/technicianUtils'
import { useTeamMembersQuery } from '../../settings/teamMembers/queries'
import { thinScrollbar } from '../../../theme'
import { COLUMN_WIDTH, HEADER_HEIGHT, TABLE_MIN_WIDTH } from '../tableLayout'
import type { WorkOrder } from '../types'
import { WorkOrderRow } from './WorkOrderRow'

const COLUMNS = 9

interface WorkOrdersTableProps {
  workOrders: WorkOrder[]
  onClearAll: () => void
  /** The filter changed and the previous rows are still shown while the new ones load. */
  stale: boolean
  filtered: boolean
}

export function WorkOrdersTable({ workOrders, onClearAll, stale, filtered }: WorkOrdersTableProps) {
  const { t } = useTranslation()
  const { data: members = [] } = useTeamMembersQuery()
  const memberNames = new Map(members.map((member) => [member.id, technicianDisplayName(member)]))

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      aria-busy={stale}
      // The page is one screen tall (`fillViewport`): the table gives way to the pager and scrolls inside, and the pager
      // sits at the bottom whatever the number of rows, so a short page does not pull it up.
      sx={{
        borderRadius: '12px',
        flex: '0 1 auto',
        minHeight: (theme) => theme.spacing(16),
        overflowY: 'auto',
        ...thinScrollbar,
        opacity: stale ? 0.6 : 1,
        transition: 'opacity 150ms',
      }}
    >
      {/* Fixed layout: with the automatic one the columns resize to whatever rows the filter leaves, and the table jumps. */}
      <Table stickyHeader sx={{ tableLayout: 'fixed', minWidth: TABLE_MIN_WIDTH, '& td': { overflowWrap: 'anywhere' } }}>
        <TableHead>
          <TableRow sx={{ height: HEADER_HEIGHT }}>
            <TableCell sx={{ width: COLUMN_WIDTH.expand }} />
            <TableCell sx={{ width: COLUMN_WIDTH.number }}>{t('workOrders.table.orderNumber')}</TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.phase }}>{t('workOrders.table.phase')}</TableCell>
            <TableCell>{t('workOrders.table.customer')}</TableCell>
            <TableCell>{t('workOrders.table.vehicle')}</TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.responsible }}>{t('workOrders.table.responsible')}</TableCell>
            <TableCell align="right" sx={{ width: COLUMN_WIDTH.amount }}>
              {t('workOrders.table.cost')}
            </TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.date }}>{t('workOrders.table.opened')}</TableCell>
            <TableCell sx={{ width: COLUMN_WIDTH.date }}>{t('workOrders.table.closed')}</TableCell>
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
            <WorkOrderRow
              key={workOrder.id}
              workOrder={workOrder}
              responsibleName={workOrder.responsibleUserId ? memberNames.get(workOrder.responsibleUserId) : undefined}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
