import { useState } from 'react'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { Pagination } from '../../../components/Pagination'
import { PhaseBadge } from '../../../components/PhaseBadge'
import { thinScrollbar } from '../../../theme'
import { OrderCost } from '../../workOrders/components/OrderCost'
import { useWorkOrdersPageQuery } from '../../workOrders/queries'
import { GridTitle } from './GridTitle'
import { GRID_COLUMN_WIDTH, GRID_HEAD_SX, GRID_MIN_WIDTH, GRID_PAGE_SIZE as PAGE_SIZE } from './gridColumns'
import { OrderDateCell } from './OrderDateCell'

const COLUMNS = 6

/** The vehicle's visits, newest first. */
export function VehicleWorkOrdersTab({ vehicleId }: { vehicleId: string }) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()
  const [requestedPage, setRequestedPage] = useState(1)
  const { data, isPending, isPlaceholderData } = useWorkOrdersPageQuery(requestedPage, PAGE_SIZE, { vehicleId })
  // The server moves a page past the end back to the last one, so the page shown comes from the response.
  const currentPage = data?.page ?? requestedPage

  return (
    <Stack spacing={2}>
      <GridTitle title={t('vehicleDetails.tabs.workOrders')} count={data?.totalCount} />

      <TableContainer
        component={Paper}
        variant="outlined"
        aria-busy={isPlaceholderData}
        sx={{
          borderRadius: '12px',
          overflowY: 'auto',
          ...thinScrollbar,
          opacity: isPlaceholderData ? 0.6 : 1,
          transition: 'opacity 150ms',
        }}
      >
        <Table sx={{ tableLayout: 'fixed', minWidth: GRID_MIN_WIDTH }}>
          <TableHead sx={GRID_HEAD_SX}>
            <TableRow>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.number }}>{t('workOrders.table.orderNumber')}</TableCell>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.phase }}>{t('workOrders.table.phase')}</TableCell>
              {/* Empty: the rejected services grid has its service here, so the cost lines up under the rejection reason. */}
              <TableCell />
              <TableCell>{t('workOrders.table.cost')}</TableCell>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.date }}>{t('workOrders.table.opened')}</TableCell>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.date }}>{t('workOrders.table.closed')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isPending &&
              Array.from({ length: 4 }, (_, row) => (
                <TableRow key={row}>
                  {Array.from({ length: COLUMNS }, (_, column) => (
                    <TableCell key={column}>
                      <Skeleton variant="text" width={72} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS} align="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
                    {t('vehicleDetails.noWorkOrders')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}

            {data?.items.map((workOrder) => (
              <TableRow key={workOrder.id} hover>
                <TableCell>
                  <Link
                    component={RouterLink}
                    to={`/orders/${workOrder.id}`}
                    underline="hover"
                    color="inherit"
                    sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                  >
                    {workOrder.orderNumber}
                  </Link>
                </TableCell>
                <TableCell>
                  <PhaseBadge name={workOrder.phaseName} type={workOrder.phaseType} />
                </TableCell>
                <TableCell />
                <TableCell>
                  <OrderCost value={workOrder.estimateTotal} />
                </TableCell>
                <TableCell>
                  <OrderDateCell value={workOrder.openedAt} zone={zone} />
                </TableCell>
                <TableCell>
                  <OrderDateCell value={workOrder.closedAt} zone={zone} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {data && (
        <Box>
          <Pagination page={currentPage} totalCount={data.totalCount} pageSize={PAGE_SIZE} onChange={setRequestedPage} />
        </Box>
      )}
    </Stack>
  )
}
