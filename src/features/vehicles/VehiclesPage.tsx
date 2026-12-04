import { useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { FormSelect } from '../../components/form/FormSelect'
import { FormTextField } from '../../components/form/FormTextField'
import { Pagination } from '../../components/Pagination'
import { useDebouncedValue } from '../workOrders/components/useDebouncedValue'
import { NextServiceCell } from './components/NextServiceCell'
import { PriorityCell } from './components/PriorityCell'
import { formatServiceDate } from './formatServiceDate'
import { useServicePrioritiesQuery } from '../settings/servicePriorities/queries'
import { useVehiclesSearchQuery } from './queries'
import type { SortDir } from './types'

const PAGE_SIZE = 10
const ALL_PRIORITIES = 'all'
const NO_PRIORITY = 'none'

export function VehiclesPage() {
  const { t, i18n } = useTranslation()
  const [requestedPage, setRequestedPage] = useState(1)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState(ALL_PRIORITIES)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data: priorities } = useServicePrioritiesQuery()

  const { data, isPending } = useVehiclesSearchQuery({
    page: requestedPage,
    pageSize: PAGE_SIZE,
    priority: priority === ALL_PRIORITIES ? undefined : priority,
    search: debouncedSearch || undefined,
    sortDir,
  })
  // The server moves a page past the end back to the last one, so the page shown comes from the response.
  const currentPage = data?.page ?? requestedPage
  const filtered = !!debouncedSearch || priority !== ALL_PRIORITIES

  function toggleSort() {
    setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
    setRequestedPage(1)
  }

  // Both columns sort by the same thing: the next service date is what the priority is made of.
  function sortableHeader(label: string) {
    return (
      <TableSortLabel active direction={sortDir} onClick={toggleSort}>
        {label}
      </TableSortLabel>
    )
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-end' }}>
        <FormTextField
          label={t('vehicles.search')}
          placeholder={t('vehicles.searchPlaceholder')}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setRequestedPage(1)
          }}
        />
        <Box sx={{ width: 240, flexShrink: 0 }}>
          <FormSelect<string>
            label={t('vehicles.priorityFilter')}
            value={priority}
            onChange={(value) => {
              setPriority(value || ALL_PRIORITIES)
              setRequestedPage(1)
            }}
            options={[
              { value: ALL_PRIORITIES, label: t('vehicles.allPriorities') },
              ...(priorities ?? []).map((item) => ({ value: String(item.order), label: item.name })),
              { value: NO_PRIORITY, label: t('vehicles.noPriority') },
            ]}
          />
        </Box>
      </Stack>

      {isPending && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {data && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('vehicles.table.vehicle')}</TableCell>
                <TableCell>{t('vehicles.table.year')}</TableCell>
                <TableCell>{t('vehicles.table.plate')}</TableCell>
                <TableCell>{t('vehicles.table.customer')}</TableCell>
                <TableCell>{t('vehicles.table.phone')}</TableCell>
                <TableCell>{t('vehicles.table.lastVisit')}</TableCell>
                <TableCell sortDirection={sortDir}>{sortableHeader(t('vehicles.table.nextService'))}</TableCell>
                <TableCell sortDirection={sortDir}>{sortableHeader(t('vehicles.table.priority'))}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
                      {t(filtered ? 'vehicles.nothingFound' : 'vehicles.noVehicles')}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {data.items.map((vehicle) => (
                <TableRow key={vehicle.id} hover>
                  <TableCell>{[vehicle.brandName, vehicle.modelName].filter(Boolean).join(' ') || '—'}</TableCell>
                  <TableCell>{vehicle.year ?? '—'}</TableCell>
                  <TableCell>{vehicle.licensePlate || vehicle.vin || '—'}</TableCell>
                  <TableCell>{vehicle.customerName ?? '—'}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{vehicle.customerPhone ?? '—'}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatServiceDate(vehicle.lastServiceDate, i18n.language)}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    <NextServiceCell vehicle={vehicle} />
                  </TableCell>
                  <TableCell>
                    <PriorityCell vehicle={vehicle} />
                  </TableCell>
                </TableRow>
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
