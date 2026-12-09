import { useCallback, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type Announcements,
  type ClientRect,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core'
import Box from '@mui/material/Box'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useConfirm } from '../../../app/confirm/useConfirm'
import { useToasters } from '../../../app/toasters/useToasters'
import { thinScrollbar } from '../../../theme'
import { moveOrderInBoard } from '../boardCache'
import { useChangeWorkOrderPhaseMutation } from '../queries'
import type { WorkOrder, WorkOrderBoard } from '../types'
import { useReopenWorkOrder } from '../useReopenWorkOrder'
import { BOARD_CHROME, BOARD_MIN_HEIGHT, COLUMN_MIN_WIDTH } from './boardLayout'
import { BoardColumn } from './BoardColumn'
import { WorkOrderCard, type MoveTarget } from './WorkOrderCard'

interface WorkOrdersBoardProps {
  board: WorkOrderBoard
  /** The filter changed and the previous board is still shown while the new one loads. */
  stale: boolean
  onShowInList: (phaseId: string) => void
}

/** How long the ring around a card that was just moved stays (a little longer than its animation). */
const MOVED_RING_MS = 1800

// A drop is decided by where the pointer is; a keyboard drag has no pointer, so the card's own box decides.
const detectLane: CollisionDetection = (args) => {
  const underPointer = pointerWithin(args)

  return underPointer.length > 0 ? underPointer : rectIntersection(args)
}

// Left and right hop to the next lane. The sortable lists' own coordinate getter knows nothing of lanes.
const hopBetweenLanes: KeyboardCoordinateGetter = (event, { context: { active, droppableRects, droppableContainers, collisionRect } }) => {
  if (!active || !collisionRect || (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight')) {
    return undefined
  }

  event.preventDefault()

  const lanes = droppableContainers
    .getEnabled()
    .map((container) => droppableRects.get(container.id))
    .filter((rect): rect is ClientRect => rect !== undefined)
    .sort((a, b) => a.left - b.left)

  const centre = collisionRect.left + collisionRect.width / 2
  const current = lanes.findIndex((rect) => centre >= rect.left && centre <= rect.right)
  const next = lanes[current + (event.code === 'ArrowRight' ? 1 : -1)]

  if (!next) {
    return undefined
  }

  return { x: next.left + (next.width - collisionRect.width) / 2, y: next.top + collisionRect.height / 2 }
}

export function WorkOrdersBoard({ board, stale, onShowInList }: WorkOrdersBoardProps) {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const toasters = useToasters()
  const { mutate } = useChangeWorkOrderPhaseMutation()
  const { reopen, isReopening } = useReopenWorkOrder()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [reopeningId, setReopeningId] = useState<string | null>(null)
  const [movedId, setMovedId] = useState<string | null>(null)
  // The query cache learns about a move a tick after the drop, and for that tick the card would show up in its old slot.
  // The move is applied to what is shown in the same render that removes the drag overlay, and dropped once the request settles.
  const [pendingMove, setPendingMove] = useState<{ id: string; phaseId: string; at: string } | null>(null)

  // Mouse after a single pixel (without any threshold dnd-kit swallows the click that opens the order); touch after a
  // short hold (a swipe still scrolls the board). The card only starts to follow the pointer once they are passed.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 1 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 8 } }),
    // Enter opens the order, so only Space picks a card up and drops it.
    useSensor(KeyboardSensor, {
      coordinateGetter: hopBetweenLanes,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  )

  const orders = useMemo(
    () => new Map(board.columns.flatMap((column) => column.items.map((order) => [order.id, order] as const))),
    [board],
  )
  const targets = useMemo<MoveTarget[]>(
    () =>
      board.columns
        .filter((column) => !column.isDeleted)
        .map((column) => ({ id: column.phaseId, name: column.phaseName, isClosed: column.systemType === 'Closed' })),
    [board],
  )
  const shown = useMemo(
    () => (pendingMove ? moveOrderInBoard(board, pendingMove.id, pendingMove.phaseId, pendingMove.at) : board),
    [board, pendingMove],
  )
  const activeOrder = activeId ? orders.get(activeId) : undefined

  // Stable between pointer moves (see `DraggableCard`): it changes only with the board's data.
  const move = useCallback(async (workOrder: WorkOrder, phaseId: string) => {
    const target = board.columns.find((column) => column.phaseId === phaseId)

    if (!target || phaseId === workOrder.phaseId) {
      return
    }

    const closing = target.systemType === 'Closed'

    if (closing) {
      const confirmed = await confirm({
        title: t('workOrders.board.closeConfirmTitle', { number: workOrder.orderNumber }),
        message: t('workOrderForm.closeConfirmMessage'),
        confirmLabel: t('workOrderForm.closeOrder'),
      })

      if (!confirmed) {
        return
      }
    }

    setMovedId(workOrder.id)
    window.setTimeout(() => setMovedId((current) => (current === workOrder.id ? null : current)), MOVED_RING_MS)

    setPendingMove({ id: workOrder.id, phaseId, at: new Date().toISOString() })

    mutate(
      { id: workOrder.id, phaseId },
      {
        onSettled: () => setPendingMove((current) => (current?.id === workOrder.id ? null : current)),
        onSuccess: () => {
          if (closing) {
            toasters.success(t('workOrderForm.closeSuccess'))
          }
        },
        onError: (error) => toasters.error(extractErrorMessage(error, t('workOrders.board.moveError'))),
      },
    )
  }, [board.columns, confirm, mutate, t, toasters])

  const handleReopen = useCallback(
    async (workOrder: WorkOrder) => {
      setReopeningId(workOrder.id)

      try {
        await reopen(workOrder)
      } finally {
        setReopeningId(null)
      }
    },
    [reopen],
  )

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(String(active.id))
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)

    const workOrder = orders.get(String(active.id))

    if (workOrder && over) {
      void move(workOrder, String(over.id))
    }
  }

  // Screen readers get names, not the ids dnd-kit would read out.
  const announcements: Announcements = {
    onDragStart: ({ active }) => t('workOrders.board.announce.pickedUp', { number: orders.get(String(active.id))?.orderNumber }),
    onDragOver: ({ over }) => {
      const column = board.columns.find((item) => item.phaseId === over?.id)

      return column ? t('workOrders.board.announce.over', { name: column.phaseName }) : undefined
    },
    onDragEnd: ({ active, over }) => {
      const number = orders.get(String(active.id))?.orderNumber
      const column = board.columns.find((item) => item.phaseId === over?.id)

      return column
        ? t('workOrders.board.announce.dropped', { number, name: column.phaseName })
        : t('workOrders.board.announce.left', { number })
    },
    onDragCancel: () => t('workOrders.board.announce.cancelled'),
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectLane}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
      accessibility={{ announcements, screenReaderInstructions: { draggable: t('workOrders.board.dragInstructions') } }}
    >
      <Box
        role="region"
        aria-label={t('workOrders.board.boardAria')}
        aria-busy={stale}
        sx={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: `minmax(${COLUMN_MIN_WIDTH}px, 1fr)`,
          gridTemplateRows: 'minmax(0, 1fr)',
          gap: 2,
          height: `calc(100dvh - ${BOARD_CHROME}px)`,
          minHeight: BOARD_MIN_HEIGHT,
          overflowX: 'auto',
          pb: 1,
          opacity: stale ? 0.6 : 1,
          transition: 'opacity 150ms',
          ...thinScrollbar,
        }}
      >
        {shown.columns.map((column) => (
          <BoardColumn
            key={column.phaseId}
            column={column}
            targets={targets}
            onMove={move}
            onReopen={handleReopen}
            reopeningId={isReopening ? reopeningId : null}
            movedId={movedId}
            onShowInList={onShowInList}
          />
        ))}
      </Box>

      {/* No drop animation: by default the card flies back to its old slot and only then shows up in the new column. */}
      <DragOverlay dropAnimation={null}>{activeOrder && <WorkOrderCard workOrder={activeOrder} lifted />}</DragOverlay>
    </DndContext>
  )
}
