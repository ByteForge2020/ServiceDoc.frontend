import { memo, useState, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type Ref } from 'react'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import CheckIcon from '@mui/icons-material/Check'
import LockOpenOutlinedIcon from '@mui/icons-material/LockOpenOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Avatar from '@mui/material/Avatar'
import AvatarGroup from '@mui/material/AvatarGroup'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import ListSubheader from '@mui/material/ListSubheader'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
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
import { boardCardShadow, boardCardShadowHover, technicianAvatar } from '../../../theme'
import { formatShopDateTime } from '../../../utils/formatShopDateTime'
import type { WorkOrder } from '../types'
import { initials, nextVisitLabel, relativeShort } from './cardFormat'

export interface MoveTarget {
  id: string
  name: string
  isClosed: boolean
}

interface WorkOrderCardProps {
  workOrder: WorkOrder
  /** The phases the order can be moved to; the menu's alternative to dragging. */
  targets?: MoveTarget[]
  onMove?: (workOrder: WorkOrder, phaseId: string) => void
  onReopen?: (workOrder: WorkOrder) => void
  reopening?: boolean
  /** The copy that follows the pointer: lifted, tilted, with no menu. */
  lifted?: boolean
  /** The card that stays in its column while its copy is being dragged. */
  ghost?: boolean
  /** Just moved here: a short ring, so a card that landed out of sight still tells where it went. */
  highlight?: boolean
  rootRef?: Ref<HTMLDivElement>
  /** The drag-and-drop attributes and listeners of the root. */
  dragProps?: HTMLAttributes<HTMLDivElement>
}

const AVATAR_SIZE = 3

const landingRing = (color: string) => keyframes`
  from { box-shadow: 0 0 0 4px ${color}; }
  to { box-shadow: 0 0 0 4px transparent; }
`

/**
 * A work order on the board: the number and age, the car (with its plate), the customer, the notes and who works on it
 * and when the next visit is. The whole card opens the order (click or Enter) and drags (a closed one stays put: it is
 * locked until it is returned to work); the same moves are in its menu for keyboards and touch screens.
 */
export const WorkOrderCard = memo(function WorkOrderCard({
  workOrder,
  targets = [],
  onMove,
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
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)

  const closed = workOrder.isClosed
  const stamp = closed ? workOrder.closedAt : workOrder.openedAt
  const age = relativeShort(stamp)
  const stampTitle = t(closed ? 'workOrders.board.closedAt' : 'workOrders.board.openedAt', {
    date: formatShopDateTime(stamp, zone),
  })
  const technicians = [...new Set(workOrder.jobs.map((job) => job.assignedUserName))]
  const nextVisit = closed ? null : nextVisitLabel(workOrder.jobs, zone)
  const path = `/orders/${workOrder.id}`

  function openOrder() {
    navigate(path)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' && event.target === event.currentTarget) {
      openOrder()
    }
  }

  function closeMenu() {
    setMenuAnchor(null)
  }

  // The menu is rendered in a portal, but React still bubbles its events to the card: a click would open the order and a
  // press or a key would start a drag.
  const keepInMenu = { onClick: stop, onMouseDown: stop, onTouchStart: stop, onKeyDown: stop }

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
        boxShadow: closed ? 'none' : boardCardShadow,
        opacity: ghost ? 0.4 : 1,
        transition: 'border-color 120ms, box-shadow 120ms, opacity 120ms',
        '&:hover': { borderColor: 'text.disabled', ...(!closed && { boxShadow: boardCardShadowHover }) },
        '&:focus-visible': { outline: `2px solid ${theme.palette.primary.dark}`, outlineOffset: 2 },
        // The menu button takes the place of the age while the card is hovered or focused, so neither moves the other.
        '&:hover .card-menu, &:focus-within .card-menu, & .card-menu[aria-expanded="true"]': { opacity: 1 },
        ...(!lifted && {
          '&:hover .card-age, &:focus-within .card-age, &:has(.card-menu[aria-expanded="true"]) .card-age': { opacity: 0 },
        }),
        '@media (hover: none)': {
          '& .card-menu': { opacity: 1, position: 'static', transform: 'none' },
          '& .card-age': { opacity: 1 },
        },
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
        <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          {age && (
            <Tooltip title={stampTitle}>
              <Typography variant="caption" noWrap className="card-age" sx={{ transition: 'opacity 120ms' }}>
                {age}
              </Typography>
            </Tooltip>
          )}
          {!lifted && (
            <IconButton
              size="small"
              className="card-menu"
              aria-label={t('workOrders.board.cardMenuAria', { number: workOrder.orderNumber })}
              aria-haspopup="menu"
              aria-expanded={menuAnchor !== null}
              onClick={(event: MouseEvent<HTMLElement>) => {
                event.stopPropagation()
                setMenuAnchor(event.currentTarget)
              }}
              onMouseDown={stop}
              onTouchStart={stop}
              sx={{
                position: 'absolute',
                top: '50%',
                right: -6,
                transform: 'translateY(-50%)',
                opacity: 0,
                transition: 'opacity 120ms',
              }}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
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

      {(technicians.length > 0 || nextVisit) && (
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', minHeight: (theme) => theme.spacing(AVATAR_SIZE) }}>
          {technicians.length > 0 ? (
            <Tooltip title={technicians.join(', ')}>
              <AvatarGroup
                max={4}
                spacing={4}
                sx={(theme) => ({
                  '& .MuiAvatar-root': {
                    width: theme.spacing(AVATAR_SIZE),
                    height: theme.spacing(AVATAR_SIZE),
                    ...theme.typography.overline,
                    letterSpacing: 0,
                    bgcolor: technicianAvatar.bg,
                    color: technicianAvatar.fg,
                    borderColor: closed ? 'background.default' : 'background.paper',
                  },
                })}
              >
                {technicians.map((name) => (
                  <Avatar key={name} alt={name}>
                    {initials(name)}
                  </Avatar>
                ))}
              </AvatarGroup>
            </Tooltip>
          ) : (
            <span />
          )}
          {nextVisit && (
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
              <CalendarTodayOutlinedIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" noWrap>
                {nextVisit}
              </Typography>
            </Stack>
          )}
        </Stack>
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

      {menuAnchor && (
        <Menu
          open
          anchorEl={menuAnchor}
          onClose={closeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          {...keepInMenu}
        >
          <MenuItem
            onClick={() => {
              closeMenu()
              openOrder()
            }}
          >
            <ListItemIcon>
              <OpenInNewIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t('workOrders.board.menuOpen')}</ListItemText>
          </MenuItem>

          {closed && onReopen && (
            <MenuItem
              onClick={() => {
                closeMenu()
                onReopen(workOrder)
              }}
            >
              <ListItemIcon>
                <LockOpenOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>{t('workOrderForm.reopenOrder')}</ListItemText>
            </MenuItem>
          )}

          {!closed && onMove && [
            <Divider key="divider" />,
            <ListSubheader key="header" disableSticky sx={{ lineHeight: '32px' }}>
              {t('workOrders.board.menuMoveTo')}
            </ListSubheader>,
            ...targets.map((target) => (
              <MenuItem
                key={target.id}
                selected={target.id === workOrder.phaseId}
                onClick={() => {
                  closeMenu()
                  if (target.id !== workOrder.phaseId) {
                    onMove(workOrder, target.id)
                  }
                }}
              >
                <ListItemIcon>{target.id === workOrder.phaseId && <CheckIcon fontSize="small" />}</ListItemIcon>
                <ListItemText>{target.name}</ListItemText>
                {target.isClosed && <LockOutlinedIcon fontSize="small" sx={{ ml: 2, color: 'text.secondary' }} />}
              </MenuItem>
            )),
          ]}
        </Menu>
      )}
    </Paper>
  )
})

function stop(event: { stopPropagation: () => void }) {
  event.stopPropagation()
}
