import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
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
import { useNavigate } from 'react-router-dom'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { NewWorkOrderDialog } from './components/NewWorkOrderDialog'
import { WorkOrderRow } from './components/WorkOrderRow'
import { Pagination } from '../../components/Pagination'
import { useWorkOrdersPageQuery } from './queries'

const PAGE_SIZE = 9

export function WorkOrdersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [requestedPage, setRequestedPage] = useState(1)
  const { data, isPending, refetch, isFetching } = useWorkOrdersPageQuery(requestedPage, PAGE_SIZE)
  const { data: shopSettings, refetch: refetchShopSettings } = useShopSettingsQuery()
  const [numberDialogOpen, setNumberDialogOpen] = useState(false)
  const workOrders = data?.items
  // The server returns the last page when asked for one past the end (e.g. after the last order of it was deleted),
  // so the page shown comes from the response, not from the request.
  const currentPage = data?.page ?? requestedPage

  // Automatic numbering on: straight to the order form, which shows the number to come. Off: the number is asked for first.
  // The setting is read afresh, since someone else may have switched it since this page loaded.
  async function handleNewWorkOrder() {
    const fresh = (await refetchShopSettings()).data ?? shopSettings

    if (fresh?.orderNumbering.enabled) {
      navigate('/orders/new')
    } else {
      setNumberDialogOpen(true)
    }
  }

  return (
    <Stack spacing={3}>
      {/* The page is named by the app bar, so the actions sit alone at the right. */}
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'flex-end' }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <IconButton onClick={() => refetch()} disabled={isFetching} aria-label={t('workOrders.refreshAria')}>
            <RefreshIcon />
          </IconButton>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleNewWorkOrder} disabled={!shopSettings}>
            {t('workOrders.newWorkOrder')}
          </Button>
        </Stack>
      </Stack>

      {numberDialogOpen && <NewWorkOrderDialog onClose={() => setNumberDialogOpen(false)} />}

      {isPending && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {workOrders && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 48 }} />
                <TableCell>{t('workOrders.table.orderNumber')}</TableCell>
                <TableCell>{t('workOrders.table.phase')}</TableCell>
                <TableCell>{t('workOrders.table.customer')}</TableCell>
                <TableCell>{t('workOrders.table.vehicle')}</TableCell>
                <TableCell>{t('workOrders.table.notes')}</TableCell>
                <TableCell>{t('workOrders.table.opened')}</TableCell>
                <TableCell>{t('workOrders.table.closed')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {workOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
                      {t('workOrders.noWorkOrders')}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {workOrders.map((workOrder) => (
                <WorkOrderRow key={workOrder.id} workOrder={workOrder} />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {data && (
        <Pagination page={currentPage} totalCount={data.totalCount} pageSize={PAGE_SIZE} onChange={setRequestedPage} />
      )}
    </Stack>
  )
}
