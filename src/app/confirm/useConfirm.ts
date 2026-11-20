import { useContext } from 'react'
import { ConfirmChoiceContext, ConfirmContext } from './ConfirmContext'

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error('useConfirm must be used within a ConfirmProvider')
  }
  return context
}

/** Like `useConfirm`, but tells which of the confirm / alternative / cancel buttons was pressed. */
export function useConfirmChoice() {
  const context = useContext(ConfirmChoiceContext)
  if (!context) {
    throw new Error('useConfirmChoice must be used within a ConfirmProvider')
  }
  return context
}
