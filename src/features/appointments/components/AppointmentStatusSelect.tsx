import { useState, type MouseEvent } from 'react'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { APPOINTMENT_STATUSES, APPOINTMENT_STATUS_COLOR, APPOINTMENT_STATUS_LABEL_KEY } from '../appointmentStatus'
import { useChangeAppointmentStatusMutation } from '../queries'
import type { AppointmentStatus } from '../types'

interface AppointmentStatusSelectProps {
  appointmentId: string
  status: AppointmentStatus
}

/**
 * The appointment's status as a coloured chip; clicking it opens a short menu of the four statuses (grey Unconfirmed,
 * blue Confirmed, green Arrived, red Did not arrive). A pick is saved at once.
 */
export function AppointmentStatusSelect({ appointmentId, status }: AppointmentStatusSelectProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const mutation = useChangeAppointmentStatusMutation(appointmentId)
  // The chip the menu hangs under; null while the menu is closed.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const open = anchor !== null

  function handleOpen(event: MouseEvent<HTMLElement>) {
    // The chevron is a child of the chip: anchor to the whole chip either way.
    setAnchor(event.currentTarget.closest<HTMLElement>('.MuiChip-root'))
  }

  function handleSelect(next: AppointmentStatus) {
    setAnchor(null)

    if (next === status) {
      return
    }

    mutation.mutate(next, {
      onError: (error) => toasters.error(extractErrorMessage(error, t('appointmentsPage.status.changeError'))),
    })
  }

  return (
    <>
      <Chip
        size="small"
        color={APPOINTMENT_STATUS_COLOR[status]}
        label={t(APPOINTMENT_STATUS_LABEL_KEY[status])}
        onClick={handleOpen}
        onDelete={handleOpen}
        deleteIcon={<ExpandMoreIcon />}
        disabled={mutation.isPending}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('appointmentsPage.status.changeAria', { status: t(APPOINTMENT_STATUS_LABEL_KEY[status]) })}
      />
      <Menu
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        slotProps={{ list: { role: 'listbox', dense: true } }}
      >
        {APPOINTMENT_STATUSES.map((option) => (
          <MenuItem key={option} role="option" selected={option === status} onClick={() => handleSelect(option)}>
            <Box
              aria-hidden
              sx={{ width: 8, height: 8, borderRadius: '50%', mr: 1.5, bgcolor: `${APPOINTMENT_STATUS_COLOR[option]}.main` }}
            />
            <ListItemText>{t(APPOINTMENT_STATUS_LABEL_KEY[option])}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
