import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useDndContext, useDraggable, useDroppable } from '@dnd-kit/core'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { boardLane } from '../../../theme'
import type { WorkOrder, WorkOrderBoardColumn } from '../types'
import type { DragData } from './boardLayout'
import { WorkOrderCard, type MoveTarget } from './WorkOrderCard'

interface BoardColumnProps {
  column: WorkOrderBoardColumn
  targets: MoveTarget[]
  onMove: (workOrder: WorkOrder, phaseId: string) => void
  onReopen: (workOrder: WorkOrder) => void
  reopeningId: string | null
  /** The order that was just moved, if any. */
  movedId: string | null
  onShowInList: (phaseId: string) => void
}

/**
 * One phase: a lane with its name and count, and the orders in it as cards. While a card is being dragged the lanes that
 * can take it show a dashed outline, and the one under the pointer fills with blue and says what dropping there does.
 */
export function BoardColumn({ column, targets, onMove, onReopen, reopeningId, movedId, onShowInList }: BoardColumnProps) {
  const { t } = useTranslation()
  const { active } = useDndContext()
  const { setNodeRef, isOver } = useDroppable({ id: column.phaseId, disabled: column.isDeleted })
  const closing = column.systemType === 'Closed'
  const draggedFrom = (active?.data.current as DragData | undefined)?.phaseId
  const canDrop = active !== null && !column.isDeleted && draggedFrom !== column.phaseId
  const hovered = canDrop && isOver
  const hiddenCount = column.totalCount - column.items.length

  return (
    <Box
      ref={setNodeRef}
      component="section"
      aria-label={t('workOrders.board.columnAria', { name: column.phaseName, count: column.totalCount })}
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: 0,
        borderRadius: '16px',
        bgcolor: hovered ? alpha(theme.palette.primary.main, 0.1) : boardLane,
        outline: '2px dashed transparent',
        outlineOffset: -2,
        transition: 'background-color 120ms, outline-color 120ms',
        ...(canDrop && { outlineColor: alpha(theme.palette.primary.main, hovered ? 0.8 : 0.35) }),
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      })}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', px: 2, pt: 2, pb: 1 }}>
        <ColumnIcon column={column} />
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" component="h2" noWrap>
            {column.phaseName}
          </Typography>
          {column.isDeleted && <Typography variant="caption">{t('workOrders.board.archived')}</Typography>}
        </Stack>
        <Chip size="small" label={column.totalCount} />
      </Stack>

      <Stack spacing={1} sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 1, pb: 1 }}>
        {(hovered || column.items.length === 0) && (
          <Box
            sx={(theme) => ({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              minHeight: theme.spacing(8),
              borderRadius: '12px',
              border: '1px dashed',
              borderColor: hovered ? 'primary.main' : 'text.disabled',
              color: hovered ? 'primary.dark' : 'text.secondary',
            })}
          >
            {hovered && closing && <LockOutlinedIcon fontSize="small" />}
            <Typography variant="body2" sx={{ color: 'inherit' }}>
              {hovered
                ? t(closing ? 'workOrders.board.dropClose' : 'workOrders.board.dropHere')
                : t('workOrders.board.empty')}
            </Typography>
          </Box>
        )}

        {column.items.map((workOrder) => (
          <DraggableCard
            key={workOrder.id}
            workOrder={workOrder}
            targets={targets}
            onMove={onMove}
            onReopen={onReopen}
            reopening={reopeningId === workOrder.id}
            highlight={movedId === workOrder.id}
          />
        ))}
      </Stack>

      {hiddenCount > 0 && (
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1, borderTop: 1, borderColor: 'divider' }}
        >
          <Typography variant="caption" noWrap>
            {t('workOrders.board.shownOf', { shown: column.items.length, total: column.totalCount })}
          </Typography>
          <Button variant="text" size="small" onClick={() => onShowInList(column.phaseId)} sx={{ mr: -1 }}>
            {t('workOrders.board.openInList')}
          </Button>
        </Stack>
      )}
    </Box>
  )
}

function ColumnIcon({ column }: { column: WorkOrderBoardColumn }) {
  if (column.isDeleted) {
    return <ArchiveOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
  }

  if (column.systemType === 'Closed') {
    return <CheckCircleOutlinedIcon fontSize="small" sx={{ color: 'success.dark' }} />
  }

  if (column.systemType === 'NoPhase') {
    return <InboxOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
  }

  return <FiberManualRecordIcon sx={{ fontSize: 12, color: 'primary.main', mx: 0.5 }} />
}

interface DraggableCardProps {
  workOrder: WorkOrder
  targets: MoveTarget[]
  onMove: (workOrder: WorkOrder, phaseId: string) => void
  onReopen: (workOrder: WorkOrder) => void
  reopening: boolean
  highlight: boolean
}

// dnd-kit re-renders every draggable on every pointer move, so what is handed to the (memoised) card is kept stable:
// otherwise all the cards would be rebuilt many times a second and the drag would lag.
function DraggableCard({ workOrder, targets, onMove, onReopen, reopening, highlight }: DraggableCardProps) {
  const data: DragData = { phaseId: workOrder.phaseId }
  const node = useRef<HTMLDivElement | null>(null)
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: workOrder.id,
    data,
    // A closed order is locked: it leaves "Closed Order" only through "Return to work".
    disabled: workOrder.isClosed,
  })

  // The column is sorted, so a card that was moved may land below the fold of its new column. It is a new element there,
  // so a keyboard user who moved it would lose their place: the focus goes with it.
  useEffect(() => {
    if (highlight) {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (document.activeElement === document.body) {
        node.current?.focus({ preventScroll: true })
      }

      node.current?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }, [highlight])

  const rootRef = useCallback(
    (element: HTMLDivElement | null) => {
      node.current = element
      setNodeRef(element)
    },
    [setNodeRef],
  )
  const dragProps = useMemo(() => ({ ...attributes, ...listeners }), [attributes, listeners])

  return (
    <WorkOrderCard
      workOrder={workOrder}
      targets={targets}
      onMove={onMove}
      onReopen={onReopen}
      reopening={reopening}
      ghost={isDragging}
      highlight={highlight}
      rootRef={rootRef}
      dragProps={dragProps}
    />
  )
}
