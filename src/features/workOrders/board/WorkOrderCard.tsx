import { memo, type HTMLAttributes, type KeyboardEvent, type Ref } from 'react'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { alpha, keyframes } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { BrandLogo } from '../../../components/BrandLogo'
import { LicensePlate } from '../../../components/LicensePlate'
import { elevation } from '../../../theme'
import { formatShopDateTime } from '../../../utils/formatShopDateTime'
import type { WorkOrder } from '../types'
import { relativeShort } from './cardFormat'

interface WorkOrderCardProps {
  workOrder: WorkOrder
  onReopen?: (workOrder: WorkOrder) => void
  reopening?: boolean
  /** The copy that follows the pointer: lifted and tilted. */
  lifted?: boolean
  /** The card that stays in its column while its copy is being dragged. */
  ghost?: boolean
  /** Just moved here: a short ring, so a card that landed out of sight still tells where it went. */
  highlight?: boolean
  rootRef?: Ref<HTMLDivElement>
  /** The drag-and-drop attributes and listeners of the root. */
  dragProps?: HTMLAttributes<HTMLDivElement>
}

const landingRing = (color: string) => keyframes`
  from { box-shadow: 0 0 0 4px ${color}; }
  to { box-shadow: 0 0 0 4px transparent; }
`

/**
 * A work order on the board: the number and age, the car (with its plate), the customer, the notes and who works on it
 * and when the next visit is. The whole card opens the order (click or Enter) and drags (a closed one stays put: it is
 * locked until it is returned to work). Keyboards pick it up with Space, touch screens after a short hold.
 */
export const WorkOrderCard = memo(function WorkOrderCard({
  workOrder,
  onReopen,
  reopening = false,
  lifted = false,
  ghost = false,
  highlight = false,
  rootRef,
  dragProps,
}: WorkOrderCardProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const zone = useShopTimeZone()

  const closed = workOrder.isClosed
  const stamp = closed ? workOrder.closedAt : workOrder.openedAt
  const age = relativeShort(stamp)
  const stampTitle = t(closed ? 'workOrders.board.closedAt' : 'workOrders.board.openedAt', {
    date: formatShopDateTime(stamp, zone),
  })
  const path = `/orders/${workOrder.id}`

  function openOrder() {
    navigate(path)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' && event.target === event.currentTarget) {
      openOrder()
    }
  }

  return (
    <Paper
      ref={rootRef}
      elevation={0}
      onClick={openOrder}
      {...dragProps}
      onKeyDown={(event) => {
        dragProps?.onKeyDown?.(event)
        handleKeyDown(event)
      }}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        p: 1.5,
        borderRadius: '12px',
        cursor: lifted ? 'grabbing' : closed ? 'pointer' : 'grab',
        userSelect: 'none',
        bgcolor: closed ? 'background.default' : 'background.paper',
        boxShadow: closed ? 'none' : elevation.low,
        opacity: ghost ? 0.4 : 1,
        transition: 'border-color 120ms, box-shadow 120ms, opacity 120ms',
        '&:hover': { borderColor: 'text.disabled', ...(!closed && { boxShadow: elevation.mid }) },
        '&:focus-visible': { outline: `2px solid ${theme.palette.primary.dark}`, outlineOffset: 2 },
        ...(lifted && { boxShadow: theme.shadows[8], transform: 'rotate(1.5deg)', borderColor: 'primary.main' }),
        ...(highlight && { animation: `${landingRing(alpha(theme.palette.primary.main, 0.6))} 1.6s ease-out` }),
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none', animation: 'none' },
      })}
    >
      {/* The car is what a mechanic looks for on the board, so it is the card's title; the number and the age are its small print. */}
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minHeight: (theme) => theme.spacing(2) }}>
        {closed && <LockOutlinedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />}
        <Typography
          variant="caption"
          aria-label={t('workOrders.board.number', { number: workOrder.orderNumber })}
          title={workOrder.orderNumber}
          sx={{ display: 'flex', gap: 0.5, flex: 1, minWidth: 0, fontVariantNumeric: 'tabular-nums' }}
        >
          <span aria-hidden>{t('workOrders.board.number', { number: '' }).trim()}</span>
          {/* The start of a number is the same for every order, the end tells them apart: a long one is cut at the start.
              Right-to-left puts the ellipsis there; the left-to-right <bdi> keeps "/" and "-" from being reordered. */}
          <Box
            component="span"
            aria-hidden
            sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', direction: 'rtl', textAlign: 'left' }}
          >
            <bdi dir="ltr">{workOrder.orderNumber}</bdi>
          </Box>
        </Typography>
        {age && (
          <Tooltip title={stampTitle}>
            <Typography variant="caption" noWrap sx={{ flexShrink: 0 }}>
              {age}
            </Typography>
          </Tooltip>
        )}
      </Stack>

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
        <BrandLogo name={workOrder.vehicle?.brandName} size="small" />
        <Typography
          variant={workOrder.vehicleDescription ? 'h5' : 'body1'}
          noWrap
          sx={{ color: workOrder.vehicleDescription ? (closed ? 'text.secondary' : 'text.primary') : 'text.secondary' }}
        >
          {workOrder.vehicleDescription ?? t('workOrders.board.noVehicle')}
        </Typography>
      </Stack>

      {(workOrder.vehicle?.licensePlate || workOrder.customerName) && (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
          {workOrder.vehicle?.licensePlate && <LicensePlate value={workOrder.vehicle.licensePlate} />}
          {workOrder.customerName && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', minWidth: 0, color: 'text.secondary' }}>
              <PersonOutlinedIcon fontSize="small" />
              <Typography variant="body2" noWrap sx={{ color: 'inherit' }}>
                {workOrder.customerName}
              </Typography>
            </Stack>
          )}
        </Stack>
      )}

      {workOrder.notes && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            overflowWrap: 'anywhere',
          }}
        >
          {workOrder.notes}
        </Typography>
      )}

      {closed && (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', minWidth: 0 }}>
          <Typography variant="caption" noWrap>
            {workOrder.closedByName ? t('workOrders.board.closedBy', { name: workOrder.closedByName }) : ''}
          </Typography>
          {onReopen && (
            <Tooltip title={t('workOrderForm.reopenOrder')}>
              <span>
                <IconButton
                  size="small"
                  aria-label={t('workOrderForm.reopenOrder')}
                  disabled={reopening}
                  onClick={(event) => {
                    event.stopPropagation()
                    onReopen(workOrder)
                  }}
                  onMouseDown={stop}
                  onTouchStart={stop}
                  sx={{ mr: -0.5 }}
                >
                  {reopening ? <CircularProgress size={20} /> : <LockOpenOutlinedIcon fontSize="small" />}
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Stack>
      )}

    </Paper>
  )
})

function stop(event: { stopPropagation: () => void }) {
  event.stopPropagation()
}
