import { useId, useMemo, useRef, useState } from 'react'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined'
import Box from '@mui/material/Box'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import Typography from '@mui/material/Typography'
import { alpha } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'

export interface AppTimeFieldProps {
  label?: string
  value: number | null
  onChange: (value: number) => void
  /** `time`: a time of day, "09:30", picked from hour and minute columns. `duration`: "1 h 30 min", picked from presets. */
  kind?: 'time' | 'duration'
  /** The step of the minute column (time) and of the arrow keys on the minutes. */
  stepMinutes?: number
  maxHour?: number
  required?: boolean
  disabled?: boolean
  /** The value is not acceptable: the box is drawn red. */
  error?: boolean
  id?: string
  /** The field's name when it has no `label` of its own (a group label above a date and a time stands for both). */
  ariaLabel?: string
}

/** The durations the duration field offers: every quarter of an hour, up to a working day. Longer ones are typed. */
const DURATION_STEP = 15
const DURATION_MAX = 8 * 60
const DURATION_VALUES = Array.from({ length: DURATION_MAX / DURATION_STEP }, (_, index) => (index + 1) * DURATION_STEP)

const ITEM_HEIGHT = 32
const COLUMN_HEIGHT = ITEM_HEIGHT * 6

function pad2(value: number): string {
  return value.toString().padStart(2, '0')
}

/** "09:05": the time of day and the duration are both written as hours and minutes. */
function splitValue(value: number | null): { hourText: string; minuteText: string } {
  if (value === null) {
    return { hourText: '', minuteText: '' }
  }
  return { hourText: pad2(Math.floor(value / 60)), minuteText: pad2(value % 60) }
}

const optionSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  height: ITEM_HEIGHT,
  flexShrink: 0,
  border: 'none',
  borderRadius: '6px',
  backgroundColor: 'transparent',
  color: 'text.primary',
  font: 'inherit',
  fontSize: (theme: { typography: { body2: { fontSize?: string | number } } }) => theme.typography.body2.fontSize,
  cursor: 'pointer',
  '&:hover': { backgroundColor: 'action.hover' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
  // The chosen one, tinted like the chosen option of the dropdown lists.
  '&[aria-selected="true"]': {
    color: 'primary.dark',
    fontWeight: 600,
    backgroundColor: (theme: { palette: { primary: { main: string } } }) => alpha(theme.palette.primary.main, 0.12),
  },
}

/** Puts the chosen option of a scrolling column in the middle of it as the column appears. */
function centerInColumn(element: HTMLElement | null) {
  const column = element?.parentElement
  if (element && column) {
    column.scrollTop = element.offsetTop - column.clientHeight / 2 + element.offsetHeight / 2
  }
}

interface ColumnProps {
  heading: string
  /** Shows the heading above the column; without it the heading is only the column's accessible name. */
  showHeading?: boolean
  width?: number
  values: { value: number; label: string }[]
  selected: number | null
  onPick: (value: number) => void
}

function PickerColumn({ heading, showHeading = true, width = 64, values, selected, onPick }: ColumnProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
      {showHeading && (
        <Typography variant="captionStrong" sx={{ color: 'text.secondary', textAlign: 'center' }}>
          {heading}
        </Typography>
      )}
      <Box
        role="listbox"
        aria-label={heading}
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          width,
          maxHeight: COLUMN_HEIGHT,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          // No scrollbar: the cut-off options at the edges show that the column scrolls, and the wheel moves it.
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {values.map((item) => (
          <Box
            key={item.value}
            component="button"
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={selected === item.value}
            ref={selected === item.value ? centerInColumn : undefined}
            // The input keeps the focus, so the field stays "being edited" while a value is picked.
            onMouseDown={(event: React.MouseEvent) => event.preventDefault()}
            onClick={() => onPick(item.value)}
            sx={optionSx}
          >
            {item.label}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export function AppTimeField({
  label,
  value,
  onChange,
  kind = 'time',
  stepMinutes = 15,
  maxHour = 23,
  required,
  disabled,
  error = false,
  id,
  ariaLabel,
}: AppTimeFieldProps) {
  const { t } = useTranslation()
  const isDuration = kind === 'duration'
  const generatedId = useId()
  const inputId = id ?? generatedId
  const labelId = `${inputId}-label`
  const labelledBy = label ? labelId : undefined

  const [editing, setEditing] = useState<{ hourText: string; minuteText: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null)
  const paperRef = useRef<HTMLDivElement | null>(null)

  const hourRef = useRef<HTMLInputElement | null>(null)
  const minuteRef = useRef<HTMLInputElement | null>(null)

  const { hourText, minuteText } = editing ?? splitValue(value)
  const focused = editing !== null

  const hourNumber = hourText === '' ? null : Number.parseInt(hourText, 10)
  const minuteNumber = minuteText === '' ? null : Number.parseInt(minuteText, 10)
  const currentTotal = hourNumber === null && minuteNumber === null ? null : (hourNumber ?? 0) * 60 + (minuteNumber ?? 0)

  function commit(nextHourText: string, nextMinuteText: string) {
    const hour = nextHourText === '' ? 0 : Number.parseInt(nextHourText, 10)
    const minute = nextMinuteText === '' ? 0 : Math.min(Number.parseInt(nextMinuteText, 10), 59)
    onChange(hour * 60 + minute)
  }

  function isInsideWidget(node: Node | null): boolean {
    if (!node) {
      return false
    }
    return !!anchorEl?.contains(node) || !!paperRef.current?.contains(node)
  }

  function close() {
    hourRef.current?.blur()
    minuteRef.current?.blur()
    setEditing(null)
    setOpen(false)
  }

  function handleFocus() {
    setEditing((prev) => prev ?? splitValue(value))
    setOpen(true)
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    if (isInsideWidget(event.relatedTarget as Node | null)) {
      return
    }
    setEditing(null)
    setOpen(false)
  }

  function handleHourChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 2)
    setEditing({ hourText: digits, minuteText })
    commit(digits, minuteText)
    if (digits.length === 2) {
      minuteRef.current?.focus()
      minuteRef.current?.select()
    }
  }

  function handleMinuteChange(event: React.ChangeEvent<HTMLInputElement>) {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 2)
    setEditing({ hourText, minuteText: digits })
    commit(hourText, digits)
  }

  // Up and down step the part the cursor is in: the hours by one, the minutes by the step; both go round.
  function stepPart(part: 'hour' | 'minute', direction: 1 | -1) {
    const hour = hourNumber ?? 0
    const minute = minuteNumber ?? 0
    const hourCount = maxHour + 1

    const nextHour = part === 'hour' ? (hour + direction + hourCount) % hourCount : hour
    const nextMinute = part === 'minute' ? (minute + direction * stepMinutes + 60) % 60 : minute

    const next = splitValue(nextHour * 60 + nextMinute)
    setEditing(next)
    commit(next.hourText, next.minuteText)
  }

  function handleHourKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowRight') {
      minuteRef.current?.focus()
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      stepPart('hour', event.key === 'ArrowUp' ? 1 : -1)
    }
    if (event.key === 'Escape' || event.key === 'Enter') {
      close()
    }
  }

  function handleMinuteKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && minuteText === '') {
      hourRef.current?.focus()
    }
    if (event.key === 'ArrowLeft' && minuteRef.current?.selectionStart === 0) {
      hourRef.current?.focus()
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      stepPart('minute', event.key === 'ArrowUp' ? 1 : -1)
    }
    if (event.key === 'Escape' || event.key === 'Enter') {
      close()
    }
  }

  // The hour is picked first and the popup stays for the minutes; the minutes close it.
  function handlePickHour(hour: number) {
    const nextMinuteText = minuteText === '' ? '00' : minuteText
    const nextHourText = pad2(hour)
    setEditing({ hourText: nextHourText, minuteText: nextMinuteText })
    commit(nextHourText, nextMinuteText)
  }

  function handlePickMinute(minute: number) {
    onChange((hourNumber ?? 0) * 60 + minute)
    close()
  }

  function handlePickTotal(total: number) {
    onChange(total)
    close()
  }

  const hourValues = useMemo(
    () => Array.from({ length: maxHour + 1 }, (_, hour) => ({ value: hour, label: pad2(hour) })),
    [maxHour],
  )
  const minuteValues = useMemo(() => {
    const items: { value: number; label: string }[] = []
    for (let minute = 0; minute < 60; minute += stepMinutes) {
      items.push({ value: minute, label: pad2(minute) })
    }
    return items
  }, [stepMinutes])

  function durationLabel(total: number): string {
    const hours = Math.floor(total / 60)
    const minutes = total % 60
    const hoursText = `${hours} ${t('common.timeField.hoursUnit')}`
    const minutesText = `${minutes} ${t('common.timeField.minutesUnit')}`

    if (hours === 0) {
      return minutesText
    }
    return minutes === 0 ? hoursText : `${hoursText} ${minutesText}`
  }

  const durationValues = DURATION_VALUES.map((total) => ({ value: total, label: durationLabel(total) }))

  const inputSx = {
    width: '2ch',
    border: 'none',
    outline: 'none',
    p: 0,
    fontSize: (theme: { typography: { body1: { fontSize?: string | number } } }) => theme.typography.body1.fontSize,
    fontFamily: 'inherit',
    fontVariantNumeric: 'tabular-nums',
    backgroundColor: 'transparent',
    color: 'text.primary',
    '&::placeholder': { color: 'text.secondary', opacity: 1 },
  }
  const Icon = isDuration ? TimerOutlinedIcon : AccessTimeIcon

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
      {label && (
        // Not a <label for>: a click on the caption must not focus the field (which opens the picker). The inputs are
        // named by it with aria-labelledby instead.
        <Typography id={labelId} variant="subtitle2" component="span" sx={{ color: 'text.primary' }}>
          {label}
          {required && (
            <Box component="span" sx={{ color: 'error.main' }}>
              {' *'}
            </Box>
          )}
        </Typography>
      )}
      <ClickAwayListener
        onClickAway={() => {
          setOpen(false)
          setEditing(null)
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Box
            ref={setAnchorEl}
            // The whole box is the field: a click on its empty part (beside the digits) opens the picker too. The mouse
            // press is kept from moving the focus off the inputs, so a field being edited is not closed by it.
            onMouseDown={(event) => {
              if (!(event.target instanceof HTMLInputElement)) {
                event.preventDefault()
              }
            }}
            onClick={(event) => {
              if (!disabled && !(event.target instanceof HTMLInputElement)) {
                hourRef.current?.focus()
                setOpen(true)
              }
            }}
            sx={{
              cursor: disabled ? 'default' : 'text',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: '38px',
              boxSizing: 'border-box',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: error ? 'error.main' : focused ? 'primary.main' : 'divider',
              boxShadow: focused
                ? (theme) => `0 0 0 3px ${alpha(error ? theme.palette.error.main : theme.palette.primary.main, 0.15)}`
                : 'none',
              backgroundColor: 'background.paper',
              opacity: disabled ? 0.5 : 1,
              pl: '14px',
              pr: '4px',
              '&:hover': {
                borderColor: error ? 'error.main' : focused ? 'primary.main' : disabled ? 'divider' : 'text.disabled',
              },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
              <Box
                id={inputId}
                component="input"
                aria-labelledby={labelledBy}
                aria-label={labelledBy ? undefined : ariaLabel}
                aria-invalid={error || undefined}
                ref={hourRef}
                value={hourText}
                disabled={disabled}
                placeholder="--"
                inputMode="numeric"
                maxLength={2}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onChange={handleHourChange}
                onKeyDown={handleHourKeyDown}
                sx={{ ...inputSx, textAlign: 'right' }}
              />
              <Typography component="span" sx={{ px: '2px', color: 'text.primary' }}>
                :
              </Typography>
              <Box
                component="input"
                aria-labelledby={labelledBy}
                aria-label={labelledBy ? undefined : ariaLabel}
                aria-invalid={error || undefined}
                ref={minuteRef}
                value={minuteText}
                disabled={disabled}
                placeholder="--"
                inputMode="numeric"
                maxLength={2}
                onFocus={handleFocus}
                onBlur={handleBlur}
                onChange={handleMinuteChange}
                onKeyDown={handleMinuteKeyDown}
                sx={{ ...inputSx, textAlign: 'left' }}
              />
            </Box>
            <IconButton
              size="small"
              disabled={disabled}
              tabIndex={-1}
              onClick={() => {
                setOpen((prev) => !prev)
                hourRef.current?.focus()
              }}
            >
              <Icon fontSize="small" sx={{ color: focused || open ? 'primary.main' : 'text.secondary' }} />
            </IconButton>
          </Box>

          <Popper open={open && !disabled} anchorEl={anchorEl} placement="bottom-start" style={{ zIndex: 1300 }}>
            <Paper ref={paperRef} elevation={8} sx={{ mt: '4px', p: 1, borderRadius: '12px' }}>
              {isDuration ? (
                <PickerColumn
                  heading={label ?? t('common.timeField.duration')}
                  showHeading={false}
                  width={152}
                  values={durationValues}
                  selected={currentTotal}
                  onPick={handlePickTotal}
                />
              ) : (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <PickerColumn
                    heading={t('common.timeField.hours')}
                    values={hourValues}
                    selected={hourNumber}
                    onPick={handlePickHour}
                  />
                  <Box sx={{ width: '1px', alignSelf: 'stretch', backgroundColor: 'divider' }} />
                  <PickerColumn
                    heading={t('common.timeField.minutes')}
                    values={minuteValues}
                    selected={minuteNumber}
                    onPick={handlePickMinute}
                  />
                </Box>
              )}
            </Paper>
          </Popper>
        </Box>
      </ClickAwayListener>
    </Box>
  )
}
