import { useState, type FormEvent } from 'react'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { FormSelect } from '../../../components/form/FormSelect'
import { FormTextField } from '../../../components/form/FormTextField'
import { useBrandsQuery } from '../../brands/queries'
import { useModelsByBrandQuery } from '../../vehicleModels/queries'
import { MAX_RULE_MILEAGE_KM, MAX_RULE_MONTHS, type ServiceRule, type ServiceRulePayload } from './types'

const ANY = 'any'
const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR + 1 - 1950 + 1 }, (_, i) => CURRENT_YEAR + 1 - i)

interface ServiceRuleFormModalProps {
  title: string
  rule: ServiceRule | null
  isSaving: boolean
  onClose: () => void
  onSave: (payload: ServiceRulePayload) => void
}

export function ServiceRuleFormModal({ title, rule, isSaving, onClose, onSave }: ServiceRuleFormModalProps) {
  const { t, i18n } = useTranslation()
  const [brandId, setBrandId] = useState<string>(rule?.brandId ?? ANY)
  const [modelId, setModelId] = useState<string>(rule?.modelId ?? ANY)
  const [year, setYear] = useState<string>(rule?.year != null ? String(rule.year) : ANY)
  const [months, setMonths] = useState(rule?.months != null ? String(rule.months) : '')
  const [mileageKm, setMileageKm] = useState(rule?.mileageKm != null ? String(rule.mileageKm) : '')

  const { data: brands, isLoading: brandsLoading } = useBrandsQuery()
  const { data: models, isLoading: modelsLoading } = useModelsByBrandQuery(brandId === ANY ? null : brandId)

  const monthsValue = months ? Number(months) : null
  const mileageValue = mileageKm ? Number(mileageKm) : null
  const intervalValid =
    (monthsValue != null && monthsValue > 0 && monthsValue <= MAX_RULE_MONTHS) ||
    (mileageValue != null && mileageValue > 0 && mileageValue <= MAX_RULE_MILEAGE_KM)
  const fieldsInRange =
    (monthsValue == null || (monthsValue > 0 && monthsValue <= MAX_RULE_MONTHS)) &&
    (mileageValue == null || (mileageValue > 0 && mileageValue <= MAX_RULE_MILEAGE_KM))
  const canSave = intervalValid && fieldsInRange && !isSaving

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!canSave) {
      return
    }

    onSave({
      brandId: brandId === ANY ? null : brandId,
      modelId: brandId === ANY || modelId === ANY ? null : modelId,
      year: year === ANY ? null : Number(year),
      months: monthsValue,
      mileageKm: mileageValue,
    })
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { borderRadius: '12px' } } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title}
        <IconButton onClick={onClose} size="small" aria-label={t('common.cancel')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <Stack spacing={3} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2}>
              <FormSelect<string>
                label={t('serviceRules.brand')}
                value={brandId}
                onChange={(value) => {
                  setBrandId(value || ANY)
                  setModelId(ANY)
                }}
                options={[
                  { value: ANY, label: t('serviceRules.anyBrand') },
                  ...(brands ?? []).map((brand) => ({ value: brand.id, label: brand.name })),
                ]}
                disabled={brandsLoading}
              />
              <FormSelect<string>
                label={t('serviceRules.model')}
                value={modelId}
                onChange={(value) => setModelId(value || ANY)}
                options={[
                  { value: ANY, label: t('serviceRules.anyModel') },
                  ...(models ?? []).map((model) => ({ value: model.id, label: model.name })),
                ]}
                disabled={brandId === ANY || modelsLoading}
              />
            </Stack>

            <FormSelect<string>
              label={t('serviceRules.year')}
              value={year}
              onChange={(value) => setYear(value === '' ? ANY : String(value))}
              options={[
                { value: ANY, label: t('serviceRules.anyYear') },
                ...YEARS.map((option) => ({ value: String(option), label: String(option) })),
              ]}
            />

            <Stack spacing={1}>
              <Stack direction="row" spacing={2}>
                <FormTextField
                  label={t('serviceRules.months')}
                  placeholder={t('serviceRules.monthsPlaceholder')}
                  value={months}
                  onChange={(event) => setMonths(event.target.value.replace(/[^0-9]/g, ''))}
                  error={monthsValue != null && (monthsValue <= 0 || monthsValue > MAX_RULE_MONTHS)}
                  slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 3 } }}
                />
                <FormTextField
                  label={t('serviceRules.mileage')}
                  placeholder={t('serviceRules.mileagePlaceholder')}
                  value={mileageKm}
                  onChange={(event) => setMileageKm(event.target.value.replace(/[^0-9]/g, ''))}
                  error={mileageValue != null && (mileageValue <= 0 || mileageValue > MAX_RULE_MILEAGE_KM)}
                  slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 7 } }}
                />
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('serviceRules.intervalHint', { maxMonths: MAX_RULE_MONTHS, maxKm: MAX_RULE_MILEAGE_KM.toLocaleString(i18n.language) })}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={onClose}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={!canSave} loading={isSaving}>
                {t('serviceRules.save')}
              </Button>
            </Stack>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  )
}
