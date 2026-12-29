import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { ShopCountry } from '../../../app/shop/shopCountry'
import { FormSelect } from '../../../components/form/FormSelect'
import { isTaxInvalid, MAX_TAX_PERCENT, MIN_TAX_PERCENT, RUSSIAN_VAT_RATES, type TaxFormState } from './taxForm'

const INPUT_WIDTH = 120
const SELECT_WIDTH = 160

interface TaxSettingsProps {
  form: TaxFormState
  country: ShopCountry
  onChange: (form: TaxFormState) => void
}

/**
 * "Price includes tax" shop setting: a checkbox plus the rate. It is saved with the tab's Save button, which asks for
 * confirmation first when the rate changes, because that changes every work order that isn't closed.
 */
export function TaxSettings({ form, country, onChange }: TaxSettingsProps) {
  const { t } = useTranslation()
  const invalid = isTaxInvalid(form, country)
  const pickRate = country === 'Russia'

  return (
    <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
      <Stack spacing={2}>
        <Typography variant="h3" component="h2">
          {t('workOrderSettings.tax.title')}
        </Typography>
        <Stack direction="row" spacing={2} sx={{ alignItems: pickRate ? 'flex-end' : 'center' }}>
          <FormControlLabel
            control={<Checkbox checked={form.enabled} onChange={(event) => onChange({ ...form, enabled: event.target.checked })} />}
            label={t('workOrderSettings.tax.priceIncludesTax')}
          />
          {pickRate ? (
            <FormSelect
              label={t('workOrderSettings.tax.rateLabel')}
              placeholder={t('workOrderSettings.tax.ratePlaceholder')}
              value={RUSSIAN_VAT_RATES.includes(Number(form.percent)) ? form.percent : ''}
              onChange={(percent) => onChange({ ...form, percent })}
              options={RUSSIAN_VAT_RATES.map((rate) => ({ value: String(rate), label: `${rate}%` }))}
              disabled={!form.enabled}
              sx={{ flex: 'none', width: SELECT_WIDTH }}
            />
          ) : (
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
          )}
        </Stack>
        <Typography variant="caption" sx={{ color: invalid ? 'error.main' : 'text.secondary' }}>
          {!invalid
            ? t('workOrderSettings.tax.hint')
            : pickRate
              ? t('workOrderSettings.tax.rateRequired')
              : t('workOrderSettings.tax.rateRange', { min: MIN_TAX_PERCENT, max: MAX_TAX_PERCENT })}
        </Typography>
      </Stack>
    </Paper>
  )
}
