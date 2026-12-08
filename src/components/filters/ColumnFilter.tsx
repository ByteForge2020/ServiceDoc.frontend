import { useId, useState, type ReactNode } from 'react'
import FilterAltIcon from '@mui/icons-material/FilterAlt'
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined'
import Badge from '@mui/material/Badge'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useTranslation } from 'react-i18next'
import { FilterPopover } from './FilterPopover'

interface ColumnFilterProps {
  /** The column's name: the popover's title and the button's accessible name. */
  column: string
  /** Something is picked in this filter: the funnel turns blue, filled and gets a dot. */
  active: boolean
  /** The width of the popover, in px. */
  width?: number
  /** The choices. They apply at once, so there is no "Apply" button; each content brings its own "Reset". */
  children: ReactNode
}

/**
 * A filter in a table header: a funnel next to the column's name that opens a popover with the choices. The table
 * shows the result straight away and `ActiveFilterChips` above it lists what is on.
 */
export function ColumnFilter({ column, active, width, children }: ColumnFilterProps) {
  const { t } = useTranslation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const popoverId = useId()
  const label = t('filters.filterBy', { column })

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          size="small"
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={anchor !== null}
          aria-controls={anchor ? popoverId : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ color: active ? 'primary.dark' : 'text.secondary' }}
        >
          <Badge color="primary" variant="dot" invisible={!active}>
            {active ? <FilterAltIcon fontSize="small" /> : <FilterAltOutlinedIcon fontSize="small" />}
          </Badge>
        </IconButton>
      </Tooltip>

      <FilterPopover id={popoverId} anchor={anchor} onClose={() => setAnchor(null)} title={column} width={width}>
        {children}
      </FilterPopover>
    </>
  )
}
