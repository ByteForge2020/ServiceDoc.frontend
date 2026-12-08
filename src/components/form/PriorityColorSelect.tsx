import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import { useTranslation } from 'react-i18next'
import { PRIORITY_COLOR_GRID, type PriorityColorKey } from '../../theme'
import { priorityColorLabel } from '../../utils/priorityColor'
import { PriorityDot } from '../PriorityDot'

interface PriorityColorSelectProps {
  value: string
  onChange: (value: PriorityColorKey) => void
  ariaLabel: string
}

/** Compact picker of a priority colour: the field shows the chosen colour, the menu is a grid of the palette's swatches. */
export function PriorityColorSelect({ value, onChange, ariaLabel }: PriorityColorSelectProps) {
  const { t } = useTranslation()

  return (
    <Select<string>
      size="small"
      fullWidth
      value={value}
      onChange={(event) => onChange(event.target.value as PriorityColorKey)}
      inputProps={{ 'aria-label': ariaLabel }}
      renderValue={(key) => <PriorityDot colorKey={key} />}
      MenuProps={{
        anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
        transformOrigin: { vertical: 'top', horizontal: 'left' },
        slotProps: { paper: { sx: { mt: 0.5 } }, list: { sx: { display: 'grid', gridTemplateColumns: `repeat(${PRIORITY_COLOR_GRID[0].length}, auto)`, gap: 1, p: 1 } } },
      }}
    >
      {PRIORITY_COLOR_GRID.flat().map((key) => (
        <MenuItem
          key={key}
          value={key}
          title={priorityColorLabel(key, t)}
          aria-label={priorityColorLabel(key, t)}
          sx={{ justifyContent: 'center', p: 1, minHeight: 0 }}
        >
          <PriorityDot colorKey={key} size={24} />
        </MenuItem>
      ))}
    </Select>
  )
}
