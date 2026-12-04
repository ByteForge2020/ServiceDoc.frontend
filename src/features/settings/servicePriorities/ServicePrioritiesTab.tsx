import { useState } from 'react'
import EditIcon from '@mui/icons-material/EditOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useToasters } from '../../../app/toasters/useToasters'
import { PriorityDot } from '../../../components/PriorityDot'
import { isPriorityColorKey, priorityColorLabel } from '../../../utils/priorityColor'
import { ServicePrioritiesModal } from './ServicePrioritiesModal'
import { priorityFromDays, priorityIntervalLabel } from './priorityInterval'
import { useReplaceServicePrioritiesMutation, useServicePrioritiesQuery } from './queries'
import type { ServicePriority } from './types'

export function ServicePrioritiesTab() {
  const { t } = useTranslation()
  const toasters = useToasters()
  const { data: priorities, isPending } = useServicePrioritiesQuery()
  const replaceMutation = useReplaceServicePrioritiesMutation()
  const [editing, setEditing] = useState(false)

  function handleSave(list: ServicePriority[]) {
    replaceMutation.mutate(list, {
      onSuccess: () => {
        toasters.success(t('servicePriorities.saveSuccess'))
        setEditing(false)
      },
      onError: (error) => toasters.error(extractErrorMessage(error, t('servicePriorities.saveError'))),
    })
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack spacing={1}>
          <Typography variant="h3" component="h2">
            {t('servicePriorities.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('servicePriorities.description')}
          </Typography>
        </Stack>
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => setEditing(true)}
          disabled={!priorities}
          sx={{ flexShrink: 0 }}
        >
          {t('servicePriorities.edit')}
        </Button>
      </Stack>

      {isPending && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {priorities && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('servicePriorities.table.name')}</TableCell>
                <TableCell>{t('servicePriorities.table.interval')}</TableCell>
                <TableCell>{t('servicePriorities.table.color')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {priorities.map((priority, index) => (
                <TableRow key={priority.order} hover>
                  <TableCell>{priority.name}</TableCell>
                  <TableCell>
                    {priorityIntervalLabel(priorityFromDays(index > 0 ? priorities[index - 1].upToDays : null), priority.upToDays)}
                  </TableCell>
                  <TableCell>
                    <PriorityDot
                      colorKey={priority.colorKey}
                      label={isPriorityColorKey(priority.colorKey) ? priorityColorLabel(priority.colorKey, t) : priority.colorKey}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {editing && priorities && (
        <ServicePrioritiesModal
          priorities={priorities}
          isSaving={replaceMutation.isPending}
          onClose={() => setEditing(false)}
          onSave={handleSave}
        />
      )}
    </Stack>
  )
}
