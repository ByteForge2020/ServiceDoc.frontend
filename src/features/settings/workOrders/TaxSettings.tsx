import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { isTaxInvalid, MAX_TAX_PERCENT, MIN_TAX_PERCENT, type TaxFormState } from './taxForm'

const INPUT_WIDTH = 120

interface TaxSettingsProps {
  form: TaxFormState
  onChange: (form: TaxFormState) => void
}

/**
 * "Price includes tax" shop setting: a checkbox plus the rate. It is saved with the tab's Save button, which asks for
 * confirmation first when the rate changes, because that changes every work order that isn't closed.
 */
export function TaxSettings({ form, onChange }: TaxSettingsProps) {
  const { t } = useTranslation()
  const invalid = isTaxInvalid(form)

  return (
    <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
      <Stack spacing={2}>
        <Typography variant="h3" component="h2">
          {t('workOrderSettings.tax.title')}
        </Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
          <FormControlLabel
            control={<Checkbox checked={form.enabled} onChange={(event) => onChange({ ...form, enabled: event.target.checked })} />}
            label={t('workOrderSettings.tax.priceIncludesTax')}
          />
          <TextField
            size="small"
            value={form.percent}
            onChange={(event) => onChange({ ...form, percent: event.target.value.replace(/\D/g, '').slice(0, 2) })}
            disabled={!form.enabled}
            error={invalid}
            sx={{ width: INPUT_WIDTH }}
            slotProps={{
              htmlInput: { 'aria-label': t('workOrderSettings.tax.rateAria'), inputMode: 'numeric' },
              input: { endAdornment: <InputAdornment position="end">%</InputAdornment> },
            }}
          />
        </Stack>
        <Typography variant="caption" sx={{ color: invalid ? 'error.main' : 'text.secondary' }}>
          {invalid
            ? t('workOrderSettings.tax.rateRange', { min: MIN_TAX_PERCENT, max: MAX_TAX_PERCENT })
            : t('workOrderSettings.tax.hint')}
        </Typography>
      </Stack>
    </Paper>
  )
}
