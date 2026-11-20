import { useState } from 'react'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import Button from '@mui/material/Button'
import Popover from '@mui/material/Popover'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'

interface DateNavButtonProps {
  value: DateTime
  onChange: (value: DateTime) => void
  /** What the button does ("Choose date"); the date it shows is added to it for screen readers. */
  ariaLabel: string
}

/**
 * The date of a calendar's navigation bar: a secondary button showing it as a phrase ("Пт, 20 ноября 2026 г.") that
 * opens a month to pick another from. It is a button, not a form field, so it sits level with "Today" and the arrows
 * (same height, border and corners, from the theme); forms use `AppDatePicker`.
 */
export function DateNavButton({ value, onChange, ariaLabel }: DateNavButtonProps) {
  const { i18n } = useTranslation()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const text = value.setLocale(i18n.language).toLocaleString({ weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
  const label = text.charAt(0).toUpperCase() + text.slice(1)

  return (
    <>
      <Button
        variant="outlined"
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-label={`${ariaLabel}: ${label}`}
        aria-haspopup="dialog"
        aria-expanded={anchorEl !== null}
      >
        {label}
        {/* Quiet and small: the icon only hints that the date opens a calendar. */}
        <CalendarMonthOutlinedIcon aria-hidden sx={{ ml: 1, fontSize: 18, color: 'text.secondary' }} />
      </Button>

      <Popover
        open={anchorEl !== null}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { mt: 1 } } }}
      >
        <DateCalendar
          autoFocus
          value={value}
          onChange={(next) => {
            if (next?.isValid) {
              onChange(next)
              setAnchorEl(null)
            }
          }}
        />
      </Popover>
    </>
  )
}
