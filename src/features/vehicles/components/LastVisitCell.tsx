import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { daysFromToday, formatServiceDate } from '../formatServiceDate'

export function LastVisitCell({ date }: { date: string | null }) {
  const { t, i18n } = useTranslation()
  const zone = useShopTimeZone()
  const daysAgo = daysFromToday(date, zone)

  if (date == null || daysAgo == null) {
    return <Typography variant="body2" sx={{ color: 'text.secondary' }}>—</Typography>
  }

  return (
    <Stack sx={{ whiteSpace: 'nowrap' }}>
      <Typography variant="body2">{formatServiceDate(date, i18n.language)}</Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {daysAgo === 0 ? t('vehicles.today') : t('vehicles.daysAgo', { count: -daysAgo })}
      </Typography>
    </Stack>
  )
}
