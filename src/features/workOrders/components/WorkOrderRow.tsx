import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TableCell from '@mui/material/TableCell'
import TableRow from '@mui/material/TableRow'
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useSlotDeleteConfirm } from '../../jobs/useSlotDeleteConfirm'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { BrandLogo } from '../../../components/BrandLogo'
import { formatShopDateTime } from '../../../utils/formatShopDateTime'
import { JobsCalendarDialog, type JobsCalendarDialogTarget } from '../../jobs/components/JobsCalendarDialog'
import { useDeleteJobMutation } from '../../jobs/queries'
import { slotErrorMessage } from '../../jobs/slotErrorMessage'
import { useDeleteServiceBayBookingMutation } from '../../serviceBayBookings/queries'
import { ROW_HEIGHT } from '../tableLayout'
import type { JobSummary, ServiceBayBookingSummary, WorkOrder } from '../types'
import { WorkOrderBookingTile } from './WorkOrderBookingTile'
import { WorkOrderJobTile } from './WorkOrderJobTile'

// The "add" links above the tiles: plain text, no background or border.
const linkButtonSx = {
  alignSelf: 'flex-start',
  p: 0,
  minWidth: 0,
  fontWeight: 600,
  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' },
} as const

const tileGridSx = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: 1.5,
} as const

interface WorkOrderRowProps {
  workOrder: WorkOrder
}

export function WorkOrderRow({ workOrder }: WorkOrderRowProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const zone = useShopTimeZone()
  const toasters = useToasters()
  const confirmSlotDelete = useSlotDeleteConfirm()
  const deleteJobMutation = useDeleteJobMutation()
  const deleteBookingMutation = useDeleteServiceBayBookingMutation()
  const [open, setOpen] = useState(false)
  const [calendarTarget, setCalendarTarget] = useState<JobsCalendarDialogTarget | null>(null)

  const order = { id: workOrder.id, orderNumber: workOrder.orderNumber }

  async function handleDeleteBooking(booking: ServiceBayBookingSummary) {
    const choice = await confirmSlotDelete({
      kind: 'booking',
      hasLinked: booking.hasLinked,
      message: t('serviceBayBookings.deleteConfirmMessage', { orderNumber: workOrder.orderNumber }),
      confirmLabel: t('serviceBayBookings.delete'),
    })

    if (!choice) {
      return
    }

    deleteBookingMutation.mutate({ id: booking.id, withLinked: choice.withLinked }, {
      onSuccess: () => {
        toasters.success(t('serviceBayBookings.deleteSuccess'))
      },
      onError: (error) => {
        toasters.error(slotErrorMessage(error, t('serviceBayBookings.deleteError')))
      },
    })
  }

  async function handleDeleteJob(job: JobSummary) {
    const choice = await confirmSlotDelete({
      kind: 'job',
      hasLinked: job.hasLinked,
      otherTechnicianNames: job.otherTechnicianNames,
      serviceBayName: job.serviceBayName,
      message: t('jobs.jobCard.deleteConfirmMessage', { orderNumber: workOrder.orderNumber }),
      confirmLabel: t('jobs.jobCard.deleteJob'),
    })

    if (!choice) {
      return
    }

    deleteJobMutation.mutate({ id: job.id, withLinked: choice.withLinked }, {
      onSuccess: () => {
        toasters.success(t('jobs.jobCard.deleteSuccess'))
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t('jobs.jobCard.deleteError')))
      },
    })
  }

  return (
    <>
      <TableRow hover onClick={() => navigate(`/orders/${workOrder.id}`)} sx={{ cursor: 'pointer', height: ROW_HEIGHT }}>
        <TableCell sx={{ width: 48 }}>
          <IconButton
            size="small"
            aria-label={open ? t('workOrders.table.collapseAria') : t('workOrders.table.expandAria')}
            onClick={(event) => {
              event.stopPropagation()
              setOpen((prev) => !prev)
            }}
          >
            <KeyboardArrowRightIcon
              fontSize="small"
              sx={{ transition: 'transform 0.2s', transform: open ? 'rotate(90deg)' : 'none' }}
            />
          </IconButton>
        </TableCell>
        <TableCell>{workOrder.orderNumber}</TableCell>
        <TableCell>
          <Chip size="small" label={workOrder.phaseName} />
        </TableCell>
        <TableCell>{workOrder.customerName ?? '—'}</TableCell>
        <TableCell>
          {workOrder.vehicleDescription ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <BrandLogo name={workOrder.vehicle?.brandName} size="small" />
              <span>{workOrder.vehicleDescription}</span>
            </Stack>
          ) : (
            '—'
          )}
        </TableCell>
        <TableCell>{workOrder.notes ?? '—'}</TableCell>
        <TableCell>{formatShopDateTime(workOrder.openedAt, zone)}</TableCell>
        <TableCell>{formatShopDateTime(workOrder.closedAt, zone)}</TableCell>
      </TableRow>

      {/* This row has no click handler of its own, so clicks inside the calendar dialog (rendered from here) can't
          bubble up to the row above and open the order. */}
      <TableRow>
        <TableCell sx={{ py: 0, bgcolor: 'action.hover', borderBottom: open ? undefined : 'none' }} colSpan={8}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ my: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {/* A closed order takes no new jobs or bookings, and the existing ones can't be changed either. */}
              {!workOrder.isClosed && (
                <>
                  <Button
                    variant="text"
                    disableRipple
                    onClick={() => setCalendarTarget({ kind: 'addJob', order })}
                    sx={linkButtonSx}
                  >
                    {t('workOrders.jobsTable.addJob')}
                  </Button>
                  <Button
                    variant="text"
                    disableRipple
                    onClick={() => setCalendarTarget({ kind: 'addBooking', order })}
                    sx={linkButtonSx}
                  >
                    {t('workOrders.jobsTable.bookServiceBay')}
                  </Button>
                </>
              )}

              {workOrder.jobs.length > 0 && (
                <Box sx={tileGridSx}>
                  {workOrder.jobs.map((job) => (
                    <WorkOrderJobTile
                      key={job.id}
                      job={job}
                      readOnly={workOrder.isClosed}
                      onEdit={(item) =>
                        setCalendarTarget({ kind: 'editJob', jobId: item.id, scheduledTime: item.scheduledTime })
                      }
                      onDelete={handleDeleteJob}
                    />
                  ))}
                </Box>
              )}

              {workOrder.serviceBayBookings.length > 0 && (
                <Box sx={tileGridSx}>
                  {workOrder.serviceBayBookings.map((booking) => (
                    <WorkOrderBookingTile
                      key={booking.id}
                      booking={booking}
                      readOnly={workOrder.isClosed}
                      onEdit={(item) =>
                        setCalendarTarget({ kind: 'editBooking', bookingId: item.id, scheduledTime: item.scheduledTime })
                      }
                      onDelete={handleDeleteBooking}
                    />
                  ))}
                </Box>
              )}
            </Box>
          </Collapse>

          {calendarTarget && <JobsCalendarDialog target={calendarTarget} onClose={() => setCalendarTarget(null)} />}
        </TableCell>
      </TableRow>
    </>
  )
}
