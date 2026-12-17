import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import {
  DATE_PRESET_KEYS,
  dateTimeToDay,
  dayToDateTime,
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
    <Stack>
      <MenuList disablePadding>
        {DATE_PRESET_KEYS.map((key) => (
          <MenuItem
            key={key}
            selected={value.preset === key}
            onClick={() => onChange({ preset: key, from: null, to: null })}
          >
            {t(`filters.presets.${key}`)}
          </MenuItem>
        ))}
      </MenuList>

      <Divider />

      <Stack spacing={1} sx={{ p: 2 }}>
        <Typography variant="subtitle2">{t('filters.customRange')}</Typography>
        <Stack direction="row" spacing={1}>
          <AppDatePicker label={t('filters.dateFrom')} value={dayToDateTime(range.from)} onChange={changeFrom} />
          <AppDatePicker label={t('filters.dateTo')} value={dayToDateTime(range.to)} onChange={changeTo} />
        </Stack>
      </Stack>
    </Stack>
  )
}
