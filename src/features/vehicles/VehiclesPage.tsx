import { useState } from 'react'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import SearchIcon from '@mui/icons-material/Search'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { Pagination } from '../../components/Pagination'
import { useDebouncedValue } from '../workOrders/components/useDebouncedValue'
import { CustomerCell } from './components/CustomerCell'
import { LastVisitCell } from './components/LastVisitCell'
import { NextServiceCell } from './components/NextServiceCell'
import { PlateCell } from './components/PlateCell'
import { PriorityCell } from './components/PriorityCell'
import { FIELD_LIMITS } from '../../utils/fieldLimits'
import { isPriorityColorKey } from '../../utils/priorityColor'
import { VehicleCell } from './components/VehicleCell'
import { VehicleSummaryTiles } from './components/VehicleSummaryTiles'
import { ALL_PRIORITIES } from './priorityFilter'
import { useVehiclesSearchQuery } from './queries'
import type { SortDir } from './types'

const PAGE_SIZE = 10
const COLUMNS = 6

export function VehiclesPage() {
  const { t } = useTranslation()
  const [requestedPage, setRequestedPage] = useState(1)
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState(ALL_PRIORITIES)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const debouncedSearch = useDebouncedValue(search.trim())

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
      {data && (
        <VehicleSummaryTiles
          summary={data.summary}
          selected={priority}
          onSelect={(key) => {
            setPriority(key)
            setRequestedPage(1)
          }}
        />
      )}

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <TextField
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setRequestedPage(1)
          }}
          placeholder={t('vehicles.searchPlaceholder')}
          sx={{ width: '100%', maxWidth: 480 }}
          slotProps={{
            htmlInput: { 'aria-label': t('vehicles.search'), maxLength: FIELD_LIMITS.search },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            },
          }}
        />
        {data && (
          <Typography variant="body2" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
            {t('vehicles.found', { count: data.totalCount })}
          </Typography>
        )}
      </Stack>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('vehicles.table.vehicle')}</TableCell>
              <TableCell>{t('vehicles.table.plate')}</TableCell>
              <TableCell>{t('vehicles.table.customer')}</TableCell>
              <TableCell>{t('vehicles.table.lastVisit')}</TableCell>
              <TableCell sortDirection={sortDir}>{sortableHeader(t('vehicles.table.nextService'))}</TableCell>
              <TableCell sortDirection={sortDir}>{sortableHeader(t('vehicles.table.priority'))}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isPending &&
              Array.from({ length: 6 }, (_, row) => (
                <TableRow key={row}>
                  {Array.from({ length: COLUMNS }, (_, column) => (
                    <TableCell key={column}>
                      <Skeleton variant="text" width={column === 0 ? 160 : 96} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS} align="center">
                  <Stack spacing={1} sx={{ alignItems: 'center', py: 4 }}>
                    <DirectionsCarOutlinedIcon sx={{ color: 'text.disabled' }} />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {t(filtered ? 'vehicles.nothingFound' : 'vehicles.noVehicles')}
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}

            {data?.items.map((vehicle) => (
              <TableRow key={vehicle.id} hover>
                <TableCell
                  sx={(theme) => ({
                    // A stripe in the priority's colour down the row's left edge: urgency reads before any text does.
                    boxShadow: isPriorityColorKey(vehicle.priorityColor)
                      ? `inset 4px 0 0 ${theme.palette.priority[vehicle.priorityColor]}`
                      : 'none',
                  })}
                >
                  <VehicleCell vehicle={vehicle} />
                </TableCell>
                <TableCell>
                  <PlateCell vehicle={vehicle} />
                </TableCell>
                <TableCell>
                  <CustomerCell vehicle={vehicle} />
                </TableCell>
                <TableCell>
                  <LastVisitCell date={vehicle.lastServiceDate} />
                </TableCell>
                <TableCell>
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

      {data && (
        <Pagination page={currentPage} totalCount={data.totalCount} pageSize={PAGE_SIZE} onChange={setRequestedPage} />
      )}
    </Stack>
  )
}
