import { useState, type FormEvent } from 'react'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useConfirmedClose } from '../../../app/unsavedChanges/useUnsavedChangesGuard'
import { CellField } from '../../../components/form/CellField'
import { PriorityColorSelect } from '../../../components/form/PriorityColorSelect'
import { PRIORITY_COLOR_GRID } from '../../../theme'
import { priorityFromDays } from './priorityInterval'
import {
  MAX_PRIORITY_DAYS,
  MAX_PRIORITY_NAME_LENGTH,
  MAX_SERVICE_PRIORITIES,
  type ServicePriority,
} from './types'

interface Row {
  key: string
  name: string
  upTo: string
  colorKey: string
}

interface ServicePrioritiesModalProps {
  priorities: ServicePriority[]
  isSaving: boolean
  onClose: () => void
  onSave: (priorities: ServicePriority[]) => void
}

const STEP_DAYS = 30

function toRows(priorities: ServicePriority[]): Row[] {
  return priorities.map((priority) => ({
    key: crypto.randomUUID(),
    name: priority.name,
    upTo: priority.upToDays != null ? String(priority.upToDays) : '',
    colorKey: priority.colorKey,
  }))
}

function parseDays(value: string): number | null {
  return /^\d+$/.test(value) ? Number(value) : null
}

/** Edits the shop's whole list: a row is a priority, "from" follows from the row above, the last row is open-ended. */
export function ServicePrioritiesModal({ priorities, isSaving, onClose, onSave }: ServicePrioritiesModalProps) {
  const { t } = useTranslation()
  const [rows, setRows] = useState(() => toRows(priorities))

  const lastIndex = rows.length - 1
  const names = rows.map((row) => row.name.trim().toLowerCase())

  const errors = rows.map((row, index) => {
    const name = row.name.trim()
    const nameInvalid = name.length === 0 || name.length > MAX_PRIORITY_NAME_LENGTH || names.indexOf(name.toLowerCase()) !== index

    if (index === lastIndex) {
      return { name: nameInvalid, upTo: false }
    }

    const upTo = parseDays(row.upTo)
    const previous = index > 0 ? parseDays(rows[index - 1].upTo) : null

    return { name: nameInvalid, upTo: upTo == null || upTo > MAX_PRIORITY_DAYS || (previous != null && upTo <= previous) }
  })

  // Rows carry random keys, so what is compared is their content.
  const rowsKey = JSON.stringify(rows.map(({ name, upTo, colorKey }) => ({ name, upTo, colorKey })))
  const [openedKey] = useState(rowsKey)
  const isDirty = rowsKey !== openedKey
  const requestClose = useConfirmedClose(isDirty, onClose)
  const canSave = !isSaving && isDirty && errors.every((error) => !error.name && !error.upTo)

  function update(index: number, patch: Partial<Row>) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  function addRow() {
    setRows((current) => {
      const middleUpTo = current.length > 1 ? parseDays(current[current.length - 2].upTo) : null
      const used = new Set(current.map((row) => row.colorKey))
      const newRow: Row = {
        key: crypto.randomUUID(),
        name: '',
        upTo: String(Math.min((middleUpTo ?? 0) + STEP_DAYS, MAX_PRIORITY_DAYS)),
        colorKey: PRIORITY_COLOR_GRID[1].find((key) => !used.has(key)) ?? 'grey',
      }

      return [...current.slice(0, -1), newRow, current[current.length - 1]]
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave) {
      return
    }

    onSave(
      rows.map((row, index) => ({
        order: index,
        name: row.name.trim(),
        upToDays: index === lastIndex ? null : Number(row.upTo),
        colorKey: row.colorKey,
      })),
    )
  }

  return (
    <Dialog open onClose={requestClose} fullWidth maxWidth="md" slotProps={{ paper: { sx: { borderRadius: '12px' } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {t('servicePriorities.editTitle')}
        <IconButton onClick={requestClose} size="small" aria-label={t('common.cancel')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('servicePriorities.editHint')}
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('servicePriorities.table.name')}</TableCell>
                  <TableCell sx={{ width: 96 }}>{t('servicePriorities.from')}</TableCell>
                  <TableCell sx={{ width: 112 }}>{t('servicePriorities.upTo')}</TableCell>
                  <TableCell sx={{ width: 160 }}>{t('servicePriorities.table.color')}</TableCell>
                  <TableCell sx={{ width: 48 }} />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row, index) => {
                  const from = priorityFromDays(index > 0 ? parseDays(rows[index - 1].upTo) : null)
                  const fromKnown = index === 0 || parseDays(rows[index - 1].upTo) != null
                  const isLast = index === lastIndex

                  return (
                    <TableRow key={row.key}>
                      <TableCell>
                        <CellField
                          value={row.name}
                          onChange={(name) => update(index, { name })}
                          ariaLabel={t('servicePriorities.table.name')}
                          numeric={false}
                          error={errors[index].name}
                          placeholder={t('servicePriorities.namePlaceholder')}
                        />
                      </TableCell>
                      <TableCell>
                        <CellField
                          value={fromKnown ? String(from) : '—'}
                          onChange={() => undefined}
                          ariaLabel={t('servicePriorities.from')}
                          readOnly
                        />
                      </TableCell>
                      <TableCell>
                        {isLast ? (
                          <CellField
                            value={fromKnown ? `${from}+` : '—'}
                            onChange={() => undefined}
                            ariaLabel={t('servicePriorities.upTo')}
                            disabled
                          />
                        ) : (
                          <CellField
                            value={row.upTo}
                            onChange={(upTo) => update(index, { upTo })}
                            ariaLabel={t('servicePriorities.upTo')}
                            maxDecimals={0}
                            error={errors[index].upTo}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <PriorityColorSelect
                          value={row.colorKey}
                          onChange={(colorKey) => update(index, { colorKey })}
                          ariaLabel={t('servicePriorities.table.color')}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          aria-label={t('servicePriorities.deleteRow')}
                          disabled={rows.length === 1}
                          onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
                        >
                          <DeleteOutlinedIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addRow}
                disabled={rows.length >= MAX_SERVICE_PRIORITIES}
              >
                {t('servicePriorities.addRow')}
              </Button>
              <Stack direction="row" spacing={2}>
                <Button variant="outlined" onClick={requestClose}>
                  {t('common.cancel')}
                </Button>
                <Button type="submit" variant="contained" disabled={!canSave} loading={isSaving}>
                  {t('servicePriorities.save')}
                </Button>
              </Stack>
            </Stack>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}
