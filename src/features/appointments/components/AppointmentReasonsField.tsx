import { useMemo, useState } from 'react'
import AddIcon from '@mui/icons-material/Add'
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import { alpha } from '@mui/material/styles'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { FIELD_LIMITS } from '../../../utils/fieldLimits'
import { useToasters } from '../../../app/toasters/useToasters'
import { VirtualizedListbox } from '../../../components/form/VirtualizedListbox'
import {
  useCreateEstimateMasterListItemMutation,
  useEstimateMasterListItemsQuery,
} from '../../workOrders/estimateMasterListQueries'
import type { AppointmentReason } from '../types'

interface SearchOption {
  id: string
  name: string
  label: string
}

interface CreateOption {
  id: '__create__'
  label: string
  isCreateOption: true
}

type Option = SearchOption | CreateOption

interface AppointmentReasonsFieldProps {
  reasons: AppointmentReason[]
  onChange: (reasons: AppointmentReason[]) => void
}

export function AppointmentReasonsField({ reasons, onChange }: AppointmentReasonsFieldProps) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const [active, setActive] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const { data: items, isLoading } = useEstimateMasterListItemsQuery()
  const createMutation = useCreateEstimateMasterListItemMutation()

  const selectedIds = useMemo(() => new Set(reasons.map((r) => r.id)), [reasons])

  const options = useMemo<SearchOption[]>(() => {
    const query = inputValue.trim().toLowerCase()

    return (items ?? [])
      .filter((item) => !selectedIds.has(item.id))
      .filter((item) => query.length === 0 || item.name.toLowerCase().includes(query))
      .map((item) => ({ id: item.id, name: item.name, label: item.name }))
  }, [items, inputValue, selectedIds])

  const trimmed = inputValue.trim()
  const hasExactMatch =
    options.some((option) => option.label.toLowerCase() === trimmed.toLowerCase()) ||
    reasons.some((reason) => reason.name.trim().toLowerCase() === trimmed.toLowerCase())

  const displayOptions: Option[] =
    trimmed.length > 0 && !hasExactMatch ? [...options, { id: '__create__', label: trimmed, isCreateOption: true }] : options

  function reset() {
    setActive(false)
    setInputValue('')
  }

  function addReason(reason: AppointmentReason) {
    onChange([...reasons, reason])
    reset()
  }

  function removeReason(id: string) {
    onChange(reasons.filter((reason) => reason.id !== id))
  }

  function handleCreate(name: string) {
    createMutation.mutate({ name }, {
      onSuccess: (created) => {
        addReason({ id: created.id, name: created.name })
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t('appointmentForm.createReasonError')))
      },
    })
  }

  return (
    // A list of rows rather than loose tags: a reason is a line of work, so it reads as an itemised list that is easy to scan.
    // The same 24px gap as between the section heading and the list, so the list sits midway between heading and button.
    <Stack spacing={3} sx={{ maxWidth: 720 }}>
      {reasons.length > 0 ? (
        <Box
          component="ul"
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '12px',
            overflow: 'hidden',
          }}
        >
          {reasons.map((reason, index) => (
            <Box
              key={reason.id}
              component="li"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                minHeight: 56,
                pl: 2,
                pr: 1,
                py: 1,
                borderTop: index > 0 ? '1px solid' : 'none',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                transition: 'background-color 120ms',
                '&:hover': { bgcolor: 'background.default' },
              }}
            >
              <Box
                aria-hidden
                sx={{
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'primary.dark',
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                }}
              >
                {index + 1}
              </Box>

              <Typography variant="body1" sx={{ flex: 1, minWidth: 0, fontWeight: 500, overflowWrap: 'anywhere' }}>
                {reason.name}
              </Typography>

              <Tooltip title={t('common.delete')}>
                <IconButton
                  size="small"
                  onClick={() => removeReason(reason.id)}
                  aria-label={t('appointmentForm.removeReason', { name: reason.name })}
                  sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          ))}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            px: 2,
            py: 2,
            border: '1px dashed',
            borderColor: 'text.disabled',
            borderRadius: '12px',
            color: 'text.secondary',
          }}
        >
          <BuildOutlinedIcon fontSize="small" aria-hidden />
          <Typography variant="body2">{t('appointmentForm.reasonHint')}</Typography>
        </Box>
      )}

      {active ? (
        <Autocomplete<Option, false, false, false>
          autoFocus
          openOnFocus
          options={displayOptions}
          loading={isLoading}
          inputValue={inputValue}
          onInputChange={(_event, newValue) => setInputValue(newValue)}
          onChange={(_event, newValue) => {
            if (!newValue) {
              return
            }
            if ('isCreateOption' in newValue) {
              handleCreate(newValue.label)
              return
            }
            addReason({ id: newValue.id, name: newValue.name })
          }}
          onBlur={() => {
            if (!inputValue) {
              setActive(false)
            }
          }}
          getOptionLabel={(option) => option.label}
          isOptionEqualToValue={(option, val) => option.id === val.id}
          filterOptions={(opts) => opts}
          noOptionsText={t('appointmentForm.noReasonsFound')}
          slots={{ listbox: VirtualizedListbox }}
          fullWidth
          renderOption={(props, option) =>
            'isCreateOption' in option ? (
              <li {...props} key="create">
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main' }}>
                  <AddIcon fontSize="small" />
                  <span>{t('common.createOption', { name: option.label })}</span>
                </Stack>
              </li>
            ) : (
              <li {...props} key={option.id}>
                {option.label}
              </li>
            )
          }
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              fullWidth
              placeholder={t('appointmentForm.reasonSearchPlaceholder')}
              slotProps={{
                ...params.slotProps,
                htmlInput: { ...params.slotProps.htmlInput, 'aria-label': t('appointmentForm.reasonLabel'), maxLength: FIELD_LIMITS.catalogName },
                input: {
                  ...params.slotProps.input,
                  endAdornment: (
                    <>
                      {(isLoading || createMutation.isPending) && <CircularProgress color="inherit" size={16} />}
                      {params.slotProps.input.endAdornment}
                    </>
                  ),
                },
              }}
            />
          )}
        />
      ) : (
        <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setActive(true)} sx={{ alignSelf: 'flex-start' }}>
          {t('appointmentForm.addReason')}
        </Button>
      )}
    </Stack>
  )
}
