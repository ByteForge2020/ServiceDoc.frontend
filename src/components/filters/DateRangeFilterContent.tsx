import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import {
  DATE_PRESET_KEYS,
  NO_DATE_FILTER,
  dateTimeToDay,
  dayToDateTime,
  isDateFilterSet,
  resolveDateFilter,
  type DateFilter,
} from '../../utils/dateRange'
import { AppDatePicker } from '../form/AppDatePicker'

interface DateRangeFilterContentProps {
  value: DateFilter
  onChange: (value: DateFilter) => void
  /** The shop's time zone: "today" and the other quick ranges are the shop's days. */
  zone: string
}

/** The content of a `FilterChip` popover for a date: quick ranges first (what people pick most), then any period of their own. */
export function DateRangeFilterContent({ value, onChange, zone }: DateRangeFilterContentProps) {
  const { t } = useTranslation()
  // A quick range shows its days in the date fields; changing one of them turns it into a period of its own.
  const range = resolveDateFilter(value, zone)

  // A half-typed date reports as invalid: it is left alone so the field keeps what is typed.
  function changeFrom(date: DateTime | null) {
    if (date && !date.isValid) {
      return
    }

    const from = dateTimeToDay(date)
    onChange({ preset: null, from, to: from && range.to && from > range.to ? from : range.to })
  }

  function changeTo(date: DateTime | null) {
    if (date && !date.isValid) {
      return
    }

    const to = dateTimeToDay(date)
    onChange({ preset: null, from: to && range.from && to < range.from ? to : range.from, to })
  }

  return (
    <Stack spacing={2}>
      <List disablePadding>
        {DATE_PRESET_KEYS.map((key) => (
          <ListItemButton
            key={key}
            selected={value.preset === key}
            onClick={() => onChange({ preset: key, from: null, to: null })}
            sx={{ mx: 0, my: 0 }}
          >
            <ListItemText primary={t(`filters.presets.${key}`)} slotProps={{ primary: { variant: 'body1' } }} />
          </ListItemButton>
        ))}
      </List>

      <Divider />

      <Stack spacing={1}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {t('filters.customRange')}
        </Typography>
        <Stack direction="row" spacing={1}>
          <AppDatePicker label={t('filters.dateFrom')} value={dayToDateTime(range.from)} onChange={changeFrom} />
          <AppDatePicker label={t('filters.dateTo')} value={dayToDateTime(range.to)} onChange={changeTo} />
        </Stack>
      </Stack>

      <Button
        variant="text"
        disabled={!isDateFilterSet(value)}
        onClick={() => onChange(NO_DATE_FILTER)}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('filters.reset')}
      </Button>
    </Stack>
  )
}
