import { useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useShopSettingsQuery } from '../../app/shop/queries'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { AppBarActions } from '../../components/layout/AppBarActions'
import { fillViewport } from '../../components/layout/fillViewport'
import { Pagination } from '../../components/Pagination'
import { usePhasesQuery } from '../settings/phases/queries'
import { BoardSkeleton } from './board/BoardSkeleton'
import { WorkOrdersBoard } from './board/WorkOrdersBoard'
import { FilterBar } from './components/FilterBar'
import { NewWorkOrderDialog } from './components/NewWorkOrderDialog'
import { ViewToggle } from './components/ViewToggle'
import { toolbarFieldSx } from '../../theme'
import { FIELD_LIMITS } from '../../utils/fieldLimits'
import { WorkOrdersTable } from './components/WorkOrdersTable'
import { useWorkOrdersBoardQuery, useWorkOrdersPageQuery } from './queries'
import { useWorkOrderFilters } from './useWorkOrderFilters'
import { hasActiveFilters, toListFilters } from './workOrderFilters'

const PAGE_SIZE = 9

export function WorkOrdersPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const zone = useShopTimeZone()
  const { filters, searchText, setSearchText, update, clearAll, view, setView } = useWorkOrderFilters()
  const { data: phases = [] } = usePhasesQuery()
  const { data: shopSettings, refetch: refetchShopSettings } = useShopSettingsQuery()
  const [numberDialogOpen, setNumberDialogOpen] = useState(false)
  const boardView = view === 'board'

  // The dates are the shop's days, so both views wait for the shop's time zone before asking.
  const listFilters = useMemo(() => toListFilters(filters, zone), [filters, zone])
  const filterKey = JSON.stringify(listFilters)
  // A different filter starts again from the first page: the page it was on may not exist in the new result.
  const [pageState, setPageState] = useState({ page: 1, filterKey })
  const requestedPage = pageState.filterKey === filterKey ? pageState.page : 1
  const ready = shopSettings !== undefined

  // Only the view on screen asks the server; the other one waits until it is chosen.
  const list = useWorkOrdersPageQuery(requestedPage, PAGE_SIZE, listFilters, ready && !boardView)
  const board = useWorkOrdersBoardQuery(listFilters, ready && boardView)
  const filtered = hasActiveFilters(filters)
  // The server returns the last page when asked for one past the end (e.g. after the last order of it was deleted),
  // so the page shown comes from the response, not from the request.
  const currentPage = list.data?.page ?? requestedPage
  const totalCount = boardView
    ? board.data?.columns.reduce((sum, column) => sum + column.totalCount, 0)
    : list.data?.totalCount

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

  // The lane's own list: the board shows only the first cards of a long lane.
  function showPhaseInList(phaseId: string) {
    update({ phaseIds: [phaseId] })
    setView('list')
  }

  return (
    // The list is one screen tall (the table scrolls inside, the pager stays at the bottom); the board flows as usual.
    // `gap`, not `spacing`, so the pager's `mt: auto` is not overridden.
    <Stack sx={(theme) => ({ ...(boardView ? {} : fillViewport(theme)), gap: 2 })}>
      <AppBarActions>
        <ViewToggle value={view} onChange={setView} />
      </AppBarActions>

      {/* The page is named by the app bar, which also holds the view switch, so one row holds everything above the table
          or board: the search, the filters (with the count) and the page's action. It is the same in both views. */}
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <TextField
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder={t('workOrders.filters.searchPlaceholder')}
          sx={{
            flex: '0 1 420px',
            minWidth: 240,
            ...toolbarFieldSx,
            // The same corners as the filter pills and the button it stands between (12px), not the 8px of a form input.
            '& .MuiOutlinedInput-root': { borderRadius: '12px' },
          }}
          slotProps={{
            htmlInput: { 'aria-label': t('workOrders.filters.searchAria'), maxLength: FIELD_LIMITS.search },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
              endAdornment: searchText ? (
                <InputAdornment position="end">
                  <IconButton size="small" edge="end" aria-label={t('filters.searchClear')} onClick={() => setSearchText('')}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />
        <FilterBar
          filters={filters}
          phases={phases}
          zone={zone}
          onChange={update}
          onClearAll={clearAll}
          totalCount={totalCount}
        />
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleNewWorkOrder} disabled={!shopSettings}>
          {t('workOrders.newWorkOrder')}
        </Button>
      </Stack>

      {numberDialogOpen && <NewWorkOrderDialog onClose={() => setNumberDialogOpen(false)} />}

      {boardView ? (
        board.data ? (
          <WorkOrdersBoard board={board.data} stale={board.isPlaceholderData} onShowInList={showPhaseInList} />
        ) : (
          <BoardSkeleton />
        )
      ) : (
        <>
          {list.isPending && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          )}

          {list.data && (
            <WorkOrdersTable
              workOrders={list.data.items}
              onClearAll={clearAll}
              stale={list.isPlaceholderData}
              filtered={filtered}
            />
          )}

          {list.data && (
            <Box sx={{ mt: 'auto', flexShrink: 0 }}>
              <Pagination
                page={currentPage}
                totalCount={list.data.totalCount}
                pageSize={PAGE_SIZE}
                onChange={(page) => setPageState({ page, filterKey })}
              />
            </Box>
          )}
        </>
      )}
    </Stack>
  )
}
