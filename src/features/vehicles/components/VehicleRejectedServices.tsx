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
import { useVehicleRejectedServicesQuery } from '../queries'
import { GridTitle } from './GridTitle'
import { GRID_COLUMN_WIDTH, GRID_HEAD_SX, GRID_MIN_WIDTH, GRID_PAGE_SIZE as PAGE_SIZE } from './gridColumns'
import { OrderDateCell } from './OrderDateCell'

const COLUMNS = 6

const CLAMP_2_LINES = {
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  overflowWrap: 'anywhere',
} as const

/** The services the customer turned down on this vehicle's orders, newest order first, with the reason when one was given. */
export function VehicleRejectedServices({ vehicleId }: { vehicleId: string }) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()
  const [requestedPage, setRequestedPage] = useState(1)
  const { data, isPending, isPlaceholderData } = useVehicleRejectedServicesQuery(vehicleId, requestedPage, PAGE_SIZE)
  // The server moves a page past the end back to the last one, so the page shown comes from the response.
  const currentPage = data?.page ?? requestedPage

  return (
    <Stack spacing={2}>
      <GridTitle title={t('vehicleDetails.rejectedServices.title')} count={data?.totalCount} />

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
              <TableCell>{t('vehicleDetails.rejectedServices.service')}</TableCell>
              <TableCell>{t('vehicleDetails.rejectedServices.reason')}</TableCell>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.date }}>{t('workOrders.table.opened')}</TableCell>
              <TableCell sx={{ width: GRID_COLUMN_WIDTH.date }}>{t('workOrders.table.closed')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isPending &&
              Array.from({ length: 3 }, (_, row) => (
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
                    {t('vehicleDetails.rejectedServices.empty')}
                  </Typography>
                </TableCell>
              </TableRow>
            )}

            {data?.items.map((service) => (
              <TableRow key={service.id} hover>
                <TableCell>
                  <Link
                    component={RouterLink}
                    to={`/orders/${service.workOrderId}`}
                    underline="hover"
                    color="inherit"
                    sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                  >
                    {service.orderNumber}
                  </Link>
                </TableCell>
                <TableCell>
                  <PhaseBadge name={service.phaseName} type={service.phaseType} />
                </TableCell>
                <TableCell>
                  <Typography variant="body1" title={service.serviceName} sx={CLAMP_2_LINES}>
                    {service.serviceName}
                  </Typography>
                </TableCell>
                <TableCell>
                  {service.rejectionReason ? (
                    <Typography variant="body1" title={service.rejectionReason} sx={{ ...CLAMP_2_LINES, color: 'text.secondary' }}>
                      {service.rejectionReason}
                    </Typography>
                  ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      —
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <OrderDateCell value={service.openedAt} zone={zone} />
                </TableCell>
                <TableCell>
                  <OrderDateCell value={service.closedAt} zone={zone} />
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
