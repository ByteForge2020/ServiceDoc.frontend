import { useState, type ReactNode } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useConfirm } from '../../../app/confirm/useConfirm'
import { useShopSettingsQuery } from '../../../app/shop/queries'
import { useFormatPhone } from '../../../app/shop/useFormatPhone'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { BrandLogo } from '../../../components/BrandLogo'
import { VehiclePlate } from '../../../components/VehiclePlate'
import { formatScheduledRange } from '../../../utils/timeGrid'
import { OrderNumberDialog } from '../../workOrders/components/OrderNumberDialog'
import { useConvertAppointmentMutation } from '../queries'
import type { Appointment } from '../types'
import { AppointmentPlannedWork } from './AppointmentPlannedWork'
import { AppointmentStatusSelect } from './AppointmentStatusSelect'

interface AppointmentDetailsDialogProps {
  appointment: Appointment
  onClose: () => void
}

export function AppointmentDetailsDialog({ appointment, onClose }: AppointmentDetailsDialogProps) {
  const { t } = useTranslation()
  const formatPhone = useFormatPhone()
  const navigate = useNavigate()
  const zone = useShopTimeZone()
  const toasters = useToasters()
  const confirm = useConfirm()
  const convertMutation = useConvertAppointmentMutation()
  const { data: shopSettings, refetch: refetchShopSettings } = useShopSettingsQuery()
  const [checkingNumbering, setCheckingNumbering] = useState(false)
  const [numberDialogOpen, setNumberDialogOpen] = useState(false)
  const [orderNumberInUse, setOrderNumberInUse] = useState(false)

  const isConverted = !!appointment.convertedWorkOrderId

  // The work order is numbered by the shop's work order numbering, never by this appointment's number. `orderNumber` is the
  // typed number while automatic work order numbering is off, and null while it is on.
  function convert(orderNumber: string | null) {
    convertMutation.mutate(
      { id: appointment.id, orderNumber },
      {
        onSuccess: (updated) => {
          toasters.success(t('appointmentsPage.details.createOrderSuccess'))
          onClose()
          if (updated.convertedWorkOrderId) {
            navigate(`/orders/${updated.convertedWorkOrderId}`)
          }
        },
        onError: (error) => {
          if (error instanceof AxiosError && error.response?.status === 409) {
            // Only a typed order number can be taken: say so under the field it was typed in.
            if (numberDialogOpen) {
              setOrderNumberInUse(true)
            } else {
              toasters.error(t('appointmentsPage.details.createOrderConflict'))
            }
            return
          }
          toasters.error(extractErrorMessage(error, t('appointmentsPage.details.createOrderError')))
        },
      },
    )
  }

  // Automatic work order numbering on: convert at once. Off: the order number is asked for first. The setting is read
  // afresh, since someone else may have switched it since this page loaded.
  async function handleConvert() {
    const confirmed = await confirm({
      title: t('appointmentsPage.details.createOrderConfirmTitle'),
      message: t('appointmentsPage.details.createOrderConfirmMessage'),
      confirmLabel: t('appointmentsPage.details.createOrder'),
    })

    if (!confirmed) {
      return
    }

    setCheckingNumbering(true)

    try {
      const fresh = (await refetchShopSettings()).data ?? shopSettings

      if (fresh?.orderNumbering.enabled) {
        convert(null)
      } else {
        setNumberDialogOpen(true)
      }
    } finally {
      setCheckingNumbering(false)
    }
  }

  function handleViewOrder() {
    if (!appointment.convertedWorkOrderId) {
      return
    }
    onClose()
    navigate(`/orders/${appointment.convertedWorkOrderId}`)
  }

  return (
    <>
      <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { borderRadius: '12px' } } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {t('appointmentsPage.details.title', { number: appointment.number })}
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Once the appointment is a work order, the order's phase is what matters: no status is shown. */}
              {!isConverted && <AppointmentStatusSelect appointmentId={appointment.id} status={appointment.status} />}
              {isConverted && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={t('appointmentsPage.details.orderCreatedBadge', { number: appointment.convertedOrderNumber })}
                />
              )}
            </Stack>

            <DetailRow
              label={t('appointmentsPage.details.dateTime')}
              value={formatScheduledRange(appointment.scheduledTime, appointment.durationMinutes, zone)}
            />

            <DetailRow
              label={t('appointmentsPage.details.client')}
              value={appointment.customerName?.trim() || t('appointmentsPage.card.noCustomer')}
              secondary={formatPhone(appointment.customer?.phone) || appointment.customer?.email || undefined}
            />

            <DetailRow
              label={t('appointmentsPage.details.vehicle')}
              value={appointment.vehicleDescription ?? t('appointmentsPage.details.noVehicle')}
              secondary={
                appointment.vehicle?.licensePlate ? (
                  <VehiclePlate value={appointment.vehicle.licensePlate} country={appointment.vehicle.licensePlateCountry} />
                ) : undefined
              }
              leading={appointment.vehicle ? <BrandLogo name={appointment.vehicle.brandName} size="small" /> : undefined}
            />

            <Stack spacing={0.5}>
              <Typography variant="captionStrong" sx={{ color: 'text.secondary' }}>
                {t('appointmentsPage.details.reason')}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                {appointment.reasons.map((reason) => (
                  <Chip key={reason.id} size="small" variant="outlined" label={reason.name} />
                ))}
              </Stack>
            </Stack>

            <AppointmentPlannedWork appointment={appointment} />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" onClick={onClose}>
            {t('common.close')}
          </Button>
          {/* A converted appointment is locked: its data lives on in the work order (the server refuses the update too). */}
          {!isConverted && (
            <Button component={RouterLink} to={`/appointments/${appointment.id}`} variant="outlined">
              {t('appointmentsPage.details.edit')}
            </Button>
          )}
          {isConverted ? (
            // The arrow says the button leaves this dialog for the order's own page.
            <Button variant="contained" endIcon={<ArrowForwardIcon />} onClick={handleViewOrder}>
              {t('appointmentsPage.details.viewOrder')}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleConvert}
              loading={convertMutation.isPending || checkingNumbering}
              disabled={!shopSettings}
            >
              {t('appointmentsPage.details.createOrder')}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {numberDialogOpen && (
        <OrderNumberDialog
          title={t('appointmentsPage.details.orderNumberDialogTitle')}
          confirmLabel={t('appointmentsPage.details.createOrder')}
          pending={convertMutation.isPending}
          numberInUse={orderNumberInUse}
          onNumberChange={() => setOrderNumberInUse(false)}
          onConfirm={convert}
          onClose={() => setNumberDialogOpen(false)}
        />
      )}
    </>
  )
}

function DetailRow({
  label,
  value,
  secondary,
  leading,
}: {
  label: string
  value: string
  secondary?: ReactNode
  leading?: ReactNode
}) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="captionStrong" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        {leading}
        <Stack spacing={0.5}>
          <Typography variant="body1">{value}</Typography>
          {secondary && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {secondary}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Stack>
  )
}
