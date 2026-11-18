import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'

interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** What the switch does, written as the "on" state ("Show rejected (3)"). A switch always has a visible label. */
  label: string
  disabled?: boolean
}

/**
 * The app's on/off switch: the pill from `theme.ts` with its label on the right. The whole label is the click target
 * (comfortably above 44px wide), and it is a real `role="switch"` for screen readers. Use it for a setting or a view
 * option that takes effect at once; an option that needs "Save" is a checkbox.
 */
export function ToggleSwitch({ checked, onChange, label, disabled = false }: ToggleSwitchProps) {
  return (
    <FormControlLabel
      control={<Switch checked={checked} onChange={(event) => onChange(event.target.checked)} />}
      label={label}
      disabled={disabled}
      slotProps={{ typography: { variant: 'body2' } }}
      sx={{ m: 0, gap: 1 }}
    />
  )
}
