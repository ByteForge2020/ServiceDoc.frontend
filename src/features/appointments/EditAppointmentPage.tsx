import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { DateTime } from 'luxon'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { extractErrorMessage } from '../../api/errorMessage'
import { useIsPlateValid, usePlateMaskAvailable } from '../../app/shop/usePlateMask'
import { useShopTimeZone } from '../../app/shop/useShopTimeZone'
import { useToasters } from '../../app/toasters/useToasters'
import { useUnsavedChangesGuard } from '../../app/unsavedChanges/useUnsavedChangesGuard'
import { isValidEmail } from '../../utils/email'
import { isCompletePhone } from '../../utils/phoneMask'
import { localDateAndMinutesToUtcIso, utcIsoToMinutesOfDay } from '../../utils/timeGrid'
import { useAppointmentSettingsQuery } from '../settings/appointments/queries'
import {
  EMPTY_CUSTOMER,
  EMPTY_VEHICLE,
  buildCustomerPayload,
  buildVehiclePayload,
  customerToFormState,
  vehicleToFormState,
} from '../workOrders/workOrderForm'
import { AppointmentFormLayout } from './components/AppointmentFormLayout'
import { useAppointmentQuery, useUpdateAppointmentMutation } from './queries'
import type { AppointmentReason } from './types'

function formSnapshot(
  customer: typeof EMPTY_CUSTOMER,
  vehicle: typeof EMPTY_VEHICLE,
  reasons: AppointmentReason[],
  date: DateTime | null,
  minutes: number | null,
) {
  return JSON.stringify({ customer, vehicle, reasonIds: reasons.map((reason) => reason.id), date: date?.toISODate() ?? null, minutes })
}

export function EditAppointmentPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const zone = useShopTimeZone()
  const toasters = useToasters()
  const { data: appointment, isPending: isLoadingAppointment } = useAppointmentQuery(id)
  const { data: settings, isPending: isSettingsPending } = useAppointmentSettingsQuery()
  const mutation = useUpdateAppointmentMutation(id ?? '')

  const [customer, setCustomer] = useState(EMPTY_CUSTOMER)
  const [vehicle, setVehicle] = useState(EMPTY_VEHICLE)
  const isPlateValid = useIsPlateValid(vehicle)
  const plateMask = usePlateMaskAvailable()
  const [reasons, setReasons] = useState<AppointmentReason[]>([])
  const [date, setDate] = useState<DateTime | null>(null)
  const [minutes, setMinutes] = useState<number | null>(null)
  const [initializedId, setInitializedId] = useState<string | undefined>(undefined)
  // What the form held when it was filled from the appointment, to tell whether anything was changed since.
  const [savedState, setSavedState] = useState<string | undefined>(undefined)
  const initialized = initializedId === appointment?.id

  // Adjusting state when the query result arrives, per React's "you might not need an Effect"
  // guidance: setting state during render (guarded by the id check) avoids an extra effect pass.
  if (appointment && !initialized) {
    const initialCustomer = customerToFormState(appointment.customer)
    const initialVehicle = vehicleToFormState(appointment.vehicle)
    const initialDate = DateTime.fromISO(appointment.scheduledTime, { zone: 'utc' }).setZone(zone).startOf('day')
    const initialMinutes = utcIsoToMinutesOfDay(appointment.scheduledTime, zone)

    setInitializedId(appointment.id)
    setSavedState(formSnapshot(initialCustomer, initialVehicle, appointment.reasons, initialDate, initialMinutes))
    setCustomer(initialCustomer)
    setVehicle(initialVehicle)
    setReasons(appointment.reasons)
    setDate(initialDate)
    setMinutes(initialMinutes)
  }

  const isDirty = initialized && formSnapshot(customer, vehicle, reasons, date, minutes) !== savedState
  const { allowLeaving } = useUnsavedChangesGuard(isDirty)

  if (isLoadingAppointment || isSettingsPending || !settings || !initialized) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  const customerPayload = buildCustomerPayload(customer)
  const vehiclePayload = buildVehiclePayload(vehicle, plateMask)

  const canSave =
    isCompletePhone(customer.phone) &&
    isValidEmail(customer.email) &&
    isPlateValid &&
    !!customerPayload &&
    !!vehiclePayload &&
    reasons.length > 0 &&
    !!date &&
    date.isValid &&
    minutes !== null &&
    !mutation.isPending

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave || !date || minutes === null || reasons.length === 0 || !appointment) {
      return
    }

    mutation.mutate(
      {
        status: appointment.status,
        customer: customerPayload,
        vehicle: vehiclePayload,
        estimateMasterListIds: reasons.map((reason) => reason.id),
        scheduledTime: localDateAndMinutesToUtcIso(date.toISODate()!, minutes, zone),
        durationMinutes: appointment.durationMinutes,
      },
      {
        onSuccess: () => {
          toasters.success(t('appointmentForm.updateSuccess'))
          allowLeaving()
          navigate('/appointments', { replace: true })
        },
        onError: (error) => {
          toasters.error(extractErrorMessage(error, t('appointmentForm.updateError')))
        },
      },
    )
  }

  return (
    <AppointmentFormLayout
      title={t('appointmentForm.editTitle')}
      numberField={{ kind: 'fixed', value: appointment?.number ?? '' }}
      onBack={() => navigate('/appointments')}
      onCancel={() => navigate('/appointments')}
      customer={customer}
      onCustomerChange={setCustomer}
      vehicle={vehicle}
      onVehicleChange={setVehicle}
      reasons={reasons}
      onReasonsChange={setReasons}
      date={date}
      onDateChange={setDate}
      minutes={minutes}
      onMinutesChange={setMinutes}
      settings={settings}
      onSubmit={handleSubmit}
      saving={mutation.isPending}
      saveLabel={t('appointmentForm.saveLabel')}
      canSave={canSave}
      isDirty={isDirty}
    />
  )
}
