import { useState } from 'react'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import SearchIcon from '@mui/icons-material/Search'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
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
import TableSortLabel from '@mui/material/TableSortLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { fillViewport } from '../../components/layout/fillViewport'
import { Pagination } from '../../components/Pagination'
import { thinScrollbar, toolbarFieldSx } from '../../theme'
import { useDebouncedValue } from '../workOrders/components/useDebouncedValue'
import { CustomerCell } from './components/CustomerCell'
import { LastVisitCell } from './components/LastVisitCell'
import { NextServiceCell } from './components/NextServiceCell'
import { PlateCell } from './components/PlateCell'
import { PriorityCell } from './components/PriorityCell'
import { FIELD_LIMITS } from '../../utils/fieldLimits'
import { isPriorityColorKey } from '../../utils/priorityColor'
import { VehicleCell } from './components/VehicleCell'
import { VehicleFilterBar } from './components/VehicleFilterBar'
import { useVehicleFilterOptionsQuery, useVehiclesSearchQuery } from './queries'
import type { SortDir } from './types'
import { NO_VEHICLE_FILTERS, hasActiveVehicleFilters, type VehicleFilters } from './vehicleFilters'

const PAGE_SIZE = 10
const COLUMNS = 6

export function VehiclesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [requestedPage, setRequestedPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(NO_VEHICLE_FILTERS)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const debouncedSearch = useDebouncedValue(search.trim())
  const { data: filterOptions } = useVehicleFilterOptionsQuery()

  const { data, isPending } = useVehiclesSearchQuery({
    page: requestedPage,
    pageSize: PAGE_SIZE,
    priority: filters.priority,
    search: debouncedSearch || undefined,
    sortDir,
    brandIds: filters.brandIds,
    modelIds: filters.modelIds,
  })
  // The server moves a page past the end back to the last one, so the page shown comes from the response.
  const currentPage = data?.page ?? requestedPage
  const filtered = !!debouncedSearch || hasActiveVehicleFilters(filters)

  function changeFilters(patch: Partial<VehicleFilters>) {
    const next = { ...filters, ...patch }

    // A model of a make that is no longer picked would silently keep filtering with nothing to show for it.
    if (patch.brandIds && patch.brandIds.length > 0 && filterOptions) {
      const offered = new Set(
        filterOptions.models.filter((model) => patch.brandIds!.includes(model.brandId)).map((model) => model.id),
      )
      next.modelIds = next.modelIds.filter((id) => offered.has(id))
    }

    setFilters(next)
    setRequestedPage(1)
  }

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
    // One screen tall: the table scrolls inside and the pager stays at the bottom of the window (gap, not `spacing`,
    // so the pager's `mt: auto` is not overridden).
    <Stack sx={(theme) => ({ ...fillViewport(theme), gap: 3 })}>
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2, flexShrink: 0 }}>
        <TextField
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setRequestedPage(1)
          }}
          placeholder={t('vehicles.searchPlaceholder')}
          sx={{
            flex: '0 1 420px',
            minWidth: 240,
            ...toolbarFieldSx,
            // The same corners as the filter pills it stands beside (12px), not the 8px of a form input.
            '& .MuiOutlinedInput-root': { borderRadius: '12px' },
          }}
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
        <VehicleFilterBar
          filters={filters}
          summary={data?.summary ?? []}
          options={filterOptions}
          onChange={changeFilters}
          onClearAll={() => changeFilters(NO_VEHICLE_FILTERS)}
          totalCount={data?.totalCount}
        />
      </Stack>

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ borderRadius: '12px', flex: '0 1 auto', minHeight: (theme) => theme.spacing(16), overflowY: 'auto', ...thinScrollbar }}
      >
        <Table stickyHeader>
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
              <TableRow key={vehicle.id} hover onClick={() => navigate(`/vehicles/${vehicle.id}`)} sx={{ cursor: 'pointer' }}>
                <TableCell
                  sx={(theme) => ({
                    // A stripe in the priority's colour down the row's left edge: urgency reads before any text does.
                    boxShadow: isPriorityColorKey(vehicle.priorityColor)
                      ? `inset 4px 0 0 ${theme.palette.priority[vehicle.priorityColor]}`
                      : 'none',
                  })}
                >
                  {/* The row opens the vehicle for a mouse; the name is the same way in for a keyboard and for "open in a new tab". */}
                  <Link
                    component={RouterLink}
                    to={`/vehicles/${vehicle.id}`}
                    underline="none"
                    color="inherit"
                    onClick={(event) => event.stopPropagation()}
                    sx={{ display: 'block' }}
                  >
                    <VehicleCell vehicle={vehicle} />
                  </Link>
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
        <Box sx={{ mt: 'auto', flexShrink: 0 }}>
          <Pagination page={currentPage} totalCount={data.totalCount} pageSize={PAGE_SIZE} onChange={setRequestedPage} />
        </Box>
      )}
    </Stack>
  )
}
