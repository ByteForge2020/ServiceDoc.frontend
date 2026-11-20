import { createContext } from 'react'

export interface ConfirmOptions {
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  /** Only the confirm button: an information dialog that is just acknowledged. */
  hideCancel?: boolean
  /** A second way to go on, next to the confirm one (only for `useConfirmChoice`): its button is shown when this is set. */
  alternativeLabel?: string
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

/** Which button was pressed: the confirm one, the alternative one, or cancel (also closing the dialog). */
export type ConfirmChoice = 'confirm' | 'alternative' | 'cancel'

export type ConfirmChoiceFn = (options: ConfirmOptions) => Promise<ConfirmChoice>

export const ConfirmContext = createContext<ConfirmFn | null>(null)

export const ConfirmChoiceContext = createContext<ConfirmChoiceFn | null>(null)
