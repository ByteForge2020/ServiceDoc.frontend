import { useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { SettingsSaveContext } from './settingsSaveContext'

export function SettingsSaveSlotProvider({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const dirtyRef = useRef(false)
  const value = useMemo(() => ({ slot, setSlot, dirtyRef }), [slot])

  return <SettingsSaveContext.Provider value={value}>{children}</SettingsSaveContext.Provider>
}

/** The place under the settings tabs, at the right, where the open tab's Save button appears. Empty (and no room taken) for tabs that save nothing. */
export function SettingsSaveSlot() {
  const { setSlot } = useContext(SettingsSaveContext)

  return <Box ref={setSlot} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2, '&:empty': { display: 'none' } }} />
}

interface SettingsSaveButtonProps {
  /** The id of the `<form>` the button submits; the form itself stays in the tab. */
  form: string
  label: string
  disabled?: boolean
  loading?: boolean
}

/** Renders the tab's Save button in the slot under the tabs, so it stays at the top however long the tab is. */
export function SettingsSaveButton({ form, label, disabled, loading }: SettingsSaveButtonProps) {
  const { slot } = useContext(SettingsSaveContext)

  if (!slot) {
    return null
  }

  return createPortal(
    <Button type="submit" form={form} variant="contained" disabled={disabled} loading={loading}>
      {label}
    </Button>,
    slot,
  )
}
