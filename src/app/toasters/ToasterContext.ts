import { createContext } from 'react'

export type ToastSeverity = 'success' | 'error' | 'info' | 'warning'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastersContextValue {
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string, action?: ToastAction) => void
  warning: (message: string) => void
}

export const ToasterContext = createContext<ToastersContextValue | null>(null)
