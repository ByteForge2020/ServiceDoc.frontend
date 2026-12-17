import { useId, useState, type ReactNode } from 'react'
import CancelIcon from '@mui/icons-material/Cancel'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import Chip from '@mui/material/Chip'
import { useTranslation } from 'react-i18next'
import { FilterPopover } from './FilterPopover'

interface FilterChipProps {
  /** What is filtered ("Opened"): the chip's name, and the popover's title. */
  label: string
  /** What is picked, in words; undefined while the filter is off. */
  value?: string
  /** Switches the filter off; the chip's cross. */
  onClear: () => void
  /** The width of the popover, in px. */
  width?: number
  /** Show all of the content with no scrolling box (see `FilterPopover`). */
  fitContent?: boolean
  /** The choices. They apply at once, so there is no "Apply" button; each content brings its own "Reset". */
  children: ReactNode
}

/**
 * A filter as a pill, for screens with no table header to hang a funnel on (the board). Off it reads "Opened ⌄"; on it
 * turns blue and reads just the pick, "Today ✕", so what is filtering the view is always in sight.
 */
export function FilterChip({ label, value, onClear, width, fitContent, children }: FilterChipProps) {
  const { t } = useTranslation()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const popoverId = useId()
  const active = value !== undefined
  // The name is spoken for screen readers; on screen the pick alone is shown (the popover's title names the filter).
  const spokenName = active ? t('filters.chipValue', { name: label, value }) : label
  const text = active ? value : label

  return (
    <>
      <Chip
        variant="outlined"
        color={active ? 'primary' : 'default'}
        clickable
        aria-label={spokenName}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        aria-controls={anchor ? popoverId : undefined}
        label={
          active ? (
            text
          ) : (
            <>
              {text}
              <KeyboardArrowDownIcon fontSize="small" sx={{ ml: 0.5, mr: -0.5, verticalAlign: 'middle' }} />
            </>
          )
        }
        onClick={(event) => setAnchor(event.currentTarget)}
        onDelete={active ? onClear : undefined}
        deleteIcon={<CancelIcon aria-label={t('filters.removeChip', { name: spokenName })} />}
      />

      <FilterPopover id={popoverId} anchor={anchor} onClose={() => setAnchor(null)} title={label} width={width} fitContent={fitContent}>
        {children}
      </FilterPopover>
    </>
  )
}
