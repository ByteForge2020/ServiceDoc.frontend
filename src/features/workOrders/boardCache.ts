import type { PhaseSystemType } from '../../api/phasesApi'
import type { WorkOrder, WorkOrderBoard } from './types'

/**
 * The order of the cards in a column, the same rule as the server's: open orders with the one waiting longest on top (so
 * what is being forgotten is seen first), closed ones with the latest closing on top. A card dropped into a column lands
 * where this puts it, so nothing jumps when the server's answer arrives.
 */
export function compareInColumn(systemType: PhaseSystemType) {
  return (a: WorkOrder, b: WorkOrder): number => {
    const byTime =
      systemType === 'Closed'
        ? Date.parse(b.closedAt ?? '') - Date.parse(a.closedAt ?? '')
        : Date.parse(a.openedAt) - Date.parse(b.openedAt)

    return byTime || a.id.localeCompare(b.id)
  }
}

/**
 * The board as it will be once the order is in the other phase, for the moment before the server confirms. A target
 * column the filter hides just takes the card out of the view.
 */
export function moveOrderInBoard(board: WorkOrderBoard, orderId: string, toPhaseId: string, now: string): WorkOrderBoard {
  const source = board.columns.find((column) => column.items.some((order) => order.id === orderId))
  const order = source?.items.find((item) => item.id === orderId)

  if (!source || !order || source.phaseId === toPhaseId) {
    return board
  }

  const target = board.columns.find((column) => column.phaseId === toPhaseId)
  const closing = target?.systemType === 'Closed'
  const moved: WorkOrder | null = target
    ? {
        ...order,
        phaseId: target.phaseId,
        phaseName: target.phaseName,
        isClosed: closing,
        closedAt: closing ? now : order.closedAt,
      }
    : null

  const columns = board.columns
    .map((column) => {
      if (column.phaseId === source.phaseId) {
        return { ...column, totalCount: column.totalCount - 1, items: column.items.filter((item) => item.id !== orderId) }
      }

      if (moved && column.phaseId === toPhaseId) {
        const items = [...column.items, moved].sort(compareInColumn(column.systemType)).slice(0, board.columnLimit)

        return { ...column, totalCount: column.totalCount + 1, items }
      }

      return column
    })
    // A deleted phase is listed only while it holds orders.
    .filter((column) => !(column.isDeleted && column.totalCount === 0))

  return { ...board, columns }
}
