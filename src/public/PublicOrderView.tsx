import type { ReactNode } from 'react'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { LicensePlate } from '../components/LicensePlate'
import { controlBorder, phaseTone } from '../theme'
import { PublicOrderLine } from './PublicOrderLine'
import type { PublicOrder, PublicPart, PublicWork } from './types'
import { usePublicOrderFormat } from './usePublicOrderFormat'

interface PublicOrderViewProps {
  order: PublicOrder
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Typography variant="overline" component="h2" sx={{ display: 'block', color: 'text.secondary', mb: 0.5 }}>
      {children}
    </Typography>
  )
}

function TotalRow({ label, value, quiet = false }: { label: string; value: string; quiet?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', columnGap: 2 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: quiet ? 'text.secondary' : 'text.primary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
      >
        {value}
      </Typography>
    </Stack>
  )
}

export function PublicOrderView({ order }: PublicOrderViewProps) {
  const { t } = useTranslation()
  const { formatMoney, formatNumber, formatDate } = usePublicOrderFormat(order.timeZoneId)
  const { shop, vehicle } = order

  const tone = order.phaseType === 'Closed' ? phaseTone.closed : order.phaseType === 'NoPhase' ? phaseTone.noPhase : phaseTone.custom
  const isClosed = order.closedAt !== null
  const hasEstimate = order.works.length > 0 || order.parts.length > 0
  const carName = [vehicle?.brand, vehicle?.model].filter(Boolean).join(' ')
  const lead = isClosed
    ? t('publicOrder.closedNote')
    : order.promisedAt
      ? t('publicOrder.promised', { date: formatDate(order.promisedAt) })
      : null

  const workDetail = (work: PublicWork) => {
    const parts: string[] = []

    if (work.quantity > 1) {
      parts.push(t('publicOrder.quantityLine', { count: work.quantity }))
    }

    if (work.discount) {
      parts.push(
        t('publicOrder.discountLine', {
          value: order.discountType === 'Percent' ? `${formatNumber(work.discount)}%` : formatMoney(work.discount),
        }),
      )
    }

    return parts.join(' · ')
  }

  const partDetail = (part: PublicPart) => {
    const parts: string[] = []

    if (part.partNumber) {
      parts.push(t('publicOrder.partNumber', { number: part.partNumber }))
    }

    if (part.qty !== null && part.priceU !== null) {
      parts.push(t('publicOrder.partLine', { qty: formatNumber(part.qty), price: formatMoney(part.priceU) }))
    }

    return parts.join(' · ')
  }

  return (
    <Stack spacing={4}>
      <Box component="header">
        <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
          {shop.name}
        </Typography>
        <Typography variant="h1" sx={{ mt: 0.5, overflowWrap: 'anywhere' }}>
          {t('publicOrder.orderNumber', { number: order.orderNumber })}
        </Typography>

        <Stack direction="row" sx={{ mt: 1.5, alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
          <Box aria-hidden sx={(theme) => ({ width: theme.spacing(1), height: theme.spacing(1), borderRadius: '50%', bgcolor: tone.dot })} />
          <Typography variant="subtitle2" sx={{ color: tone.fg }}>
            {order.phaseName}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {`· ${t('publicOrder.updated', { date: formatDate(order.updatedAt) })}`}
          </Typography>
        </Stack>

        {lead && (
          <Typography variant="body1" sx={{ mt: 2 }}>
            {lead}
          </Typography>
        )}
      </Box>

      <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
        <Box
          component="section"
          sx={{ px: 3, py: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', columnGap: 2 }}
        >
          <Box sx={{ minWidth: 0 }}>
            <SectionLabel>{t('publicOrder.vehicle')}</SectionLabel>
            {(carName || vehicle?.year) && (
              <Typography variant="subtitle1">{[carName, vehicle?.year].filter(Boolean).join(', ')}</Typography>
            )}
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {isClosed && order.closedAt
                ? t('publicOrder.openedClosed', { opened: formatDate(order.openedAt, false), closed: formatDate(order.closedAt, false) })
                : t('publicOrder.opened', { date: formatDate(order.openedAt, false) })}
            </Typography>
          </Box>
          {vehicle?.licensePlate && <LicensePlate value={vehicle.licensePlate} country={vehicle.licensePlateCountry} />}
        </Box>

        {order.works.length > 0 && (
          <Box component="section" sx={{ px: 3, py: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <SectionLabel>{t('publicOrder.works')}</SectionLabel>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {order.works.map((work, index) => (
                <PublicOrderLine
                  key={index}
                  name={work.name}
                  detail={workDetail(work)}
                  amount={work.total === null ? null : formatMoney(work.total)}
                />
              ))}
            </Box>
          </Box>
        )}

        {order.parts.length > 0 && (
          <Box component="section" sx={{ px: 3, py: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <SectionLabel>{t('publicOrder.parts')}</SectionLabel>
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {order.parts.map((part, index) => (
                <PublicOrderLine
                  key={index}
                  name={part.name}
                  detail={partDetail(part)}
                  amount={part.total === null ? null : formatMoney(part.total)}
                />
              ))}
            </Box>
          </Box>
        )}

        {hasEstimate ? (
          // The dashed edge and the paper-grey fill read as the slip's tear-off total, apart from the itemised lines above.
          <Box
            component="section"
            sx={{ px: 3, py: 3, bgcolor: 'background.default', borderTop: `1px dashed ${controlBorder}` }}
          >
            <Stack spacing={0.5}>
              {order.works.length > 0 && order.parts.length > 0 && (
                <>
                  <TotalRow label={t('publicOrder.worksTotal')} value={formatMoney(order.worksTotal)} />
                  <TotalRow label={t('publicOrder.partsTotal')} value={formatMoney(order.partsTotal)} />
                </>
              )}
              {order.tax !== null && order.tax > 0 && <TotalRow quiet label={t('publicOrder.tax')} value={formatMoney(order.tax)} />}
            </Stack>

            <Stack direction="row" sx={{ mt: 1.5, justifyContent: 'space-between', alignItems: 'baseline', columnGap: 2 }}>
              <Typography variant="subtitle1">{t('publicOrder.total')}</Typography>
              <Typography variant="h3" component="p" sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                {formatMoney(order.grandTotal)}
              </Typography>
            </Stack>
          </Box>
        ) : (
          <Box component="section" sx={{ px: 3, py: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('publicOrder.noEstimate')}
            </Typography>
          </Box>
        )}
      </Paper>

      <Stack component="footer" spacing={2}>
        <Box>
          <Typography variant="subtitle1">{t('publicOrder.questions')}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {[shop.name, shop.address, shop.phoneFormatted ?? shop.phone].filter(Boolean).join(' · ')}
          </Typography>
        </Box>

        {shop.phone && (
          <Box>
            <Button component="a" href={`tel:${shop.phone}`} variant="contained" startIcon={<PhoneOutlinedIcon />}>
              {t('publicOrder.call')}
            </Button>
          </Box>
        )}
      </Stack>
    </Stack>
  )
}
