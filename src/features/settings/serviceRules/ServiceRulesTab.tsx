import { useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useConfirm } from '../../../app/confirm/useConfirm'
import { useToasters } from '../../../app/toasters/useToasters'
import { BrandLogo } from '../../../components/BrandLogo'
import { ServiceRuleFormModal } from './ServiceRuleFormModal'
import {
  useCreateServiceRuleMutation,
  useDeleteServiceRuleMutation,
  useServiceRulesQuery,
  useUpdateServiceRuleMutation,
} from './queries'
import { serviceRuleName } from './ruleName'
import { MAX_SERVICE_RULES, type ServiceRule, type ServiceRulePayload } from './types'

export function ServiceRulesTab() {
  const { t, i18n } = useTranslation()
  const toasters = useToasters()
  const confirm = useConfirm()
  const { data: rules, isPending } = useServiceRulesQuery()
  const createMutation = useCreateServiceRuleMutation()
  const updateMutation = useUpdateServiceRuleMutation()
  const deleteMutation = useDeleteServiceRuleMutation()

  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<ServiceRule | null>(null)
  const [menu, setMenu] = useState<{ anchor: HTMLElement; rule: ServiceRule } | null>(null)

  const limitReached = (rules?.length ?? 0) >= MAX_SERVICE_RULES

  function reportError(error: unknown, fallbackKey: string) {
    if (error instanceof AxiosError && error.response?.status === 409) {
      toasters.error(t('serviceRules.duplicate'))
      return
    }
    toasters.error(extractErrorMessage(error, t(fallbackKey)))
  }

  function handleCreate(payload: ServiceRulePayload) {
    createMutation.mutate(payload, {
      onSuccess: () => {
        toasters.success(t('serviceRules.createSuccess'))
        setAdding(false)
      },
      onError: (error) => reportError(error, 'serviceRules.createError'),
    })
  }

  function handleUpdate(payload: ServiceRulePayload) {
    if (!editing) {
      return
    }

    updateMutation.mutate(
      { id: editing.id, payload },
      {
        onSuccess: () => {
          toasters.success(t('serviceRules.updateSuccess'))
          setEditing(null)
        },
        onError: (error) => reportError(error, 'serviceRules.updateError'),
      },
    )
  }

  async function handleDelete(rule: ServiceRule) {
    const confirmed = await confirm({
      message: t('serviceRules.deleteConfirmMessage', { name: serviceRuleName(rule, t) }),
      confirmLabel: t('serviceRules.delete'),
      destructive: true,
    })

    if (!confirmed) {
      return
    }

    deleteMutation.mutate(rule.id, {
      onSuccess: () => toasters.success(t('serviceRules.deleteSuccess')),
      onError: (error) => reportError(error, 'serviceRules.deleteError'),
    })
  }

  return (
    <Stack spacing={3}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack spacing={1}>
          <Typography variant="h3" component="h2">
            {t('serviceRules.title')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('serviceRules.description')}
          </Typography>
        </Stack>
        <Tooltip title={limitReached ? t('serviceRules.limitReached', { max: MAX_SERVICE_RULES }) : ''}>
          <span>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)} disabled={limitReached}>
              {t('serviceRules.newRule')}
            </Button>
          </span>
        </Tooltip>
      </Stack>

      {isPending && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {rules && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('serviceRules.table.vehicles')}</TableCell>
                <TableCell>{t('serviceRules.table.months')}</TableCell>
                <TableCell>{t('serviceRules.table.mileage')}</TableCell>
                <TableCell sx={{ width: 64 }} />
              </TableRow>
            </TableHead>
            <TableBody>
              {rules.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
                      {t('serviceRules.noRules')}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
              {rules.map((rule) => (
                <TableRow key={rule.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      {rule.brandName && <BrandLogo name={rule.brandName} size="small" />}
                      <span>{serviceRuleName(rule, t)}</span>
                    </Stack>
                  </TableCell>
                  <TableCell>{rule.months ?? '—'}</TableCell>
                  <TableCell>{rule.mileageKm != null ? rule.mileageKm.toLocaleString(i18n.language) : '—'}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      aria-label={t('serviceRules.menuAria')}
                      onClick={(event) => setMenu({ anchor: event.currentTarget, rule })}
                    >
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Menu anchorEl={menu?.anchor ?? null} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem
          onClick={() => {
            setEditing(menu?.rule ?? null)
            setMenu(null)
          }}
        >
          {t('serviceRules.edit')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menu) {
              handleDelete(menu.rule)
            }
            setMenu(null)
          }}
          sx={{ color: 'error.main' }}
        >
          {t('serviceRules.delete')}
        </MenuItem>
      </Menu>

      {adding && (
        <ServiceRuleFormModal
          title={t('serviceRules.addTitle')}
          rule={null}
          isSaving={createMutation.isPending}
          onClose={() => setAdding(false)}
          onSave={handleCreate}
        />
      )}

      {editing && (
        <ServiceRuleFormModal
          title={t('serviceRules.editTitle')}
          rule={editing}
          isSaving={updateMutation.isPending}
          onClose={() => setEditing(null)}
          onSave={handleUpdate}
        />
      )}
    </Stack>
  )
}
