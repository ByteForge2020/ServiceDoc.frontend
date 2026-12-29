import { useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useConfirm } from '../../../app/confirm/useConfirm'
import {
  useShopSettingsQuery,
  useUpdateTaxSettingsMutation,
  useUpdateWorkOrderSettingsMutation,
} from '../../../app/shop/queries'
import type { DiscountType, ShopSettings } from '../../../app/shop/shopApi'
import { useShopCountry } from '../../../app/shop/useShopCountry'
import { useToasters } from '../../../app/toasters/useToasters'
import { NumberingSettingsCard } from '../numbering/NumberingSettingsCard'
import {
  buildNumberingUpdate,
  isNumberingDirty,
  isStartMissing,
  numberingToFormState,
} from '../numbering/numberingForm'
import { useUnsavedChanges } from '../settingsSaveContext'
import { SettingsSaveButton } from '../SettingsSaveSlot'
import { workOrderKeys } from '../../workOrders/queries'
import {
  effectiveTaxRate,
  isTaxDirty,
  isTaxInvalid,
  parseTaxPercent,
  savedTaxRate,
  taxToFormState,
  type TaxFormState,
} from './taxForm'
import { TaxSettings } from './TaxSettings'

const FORM_ID = 'work-order-settings-form'

export function WorkOrdersTab() {
  const { data } = useShopSettingsQuery()

  if (!data) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return <WorkOrderSettings settings={data} />
}

function WorkOrderSettings({ settings }: { settings: ShopSettings }) {
  const { t } = useTranslation()
  const toasters = useToasters()
  const confirm = useConfirm()
  const queryClient = useQueryClient()
  const mutation = useUpdateWorkOrderSettingsMutation()
  const taxMutation = useUpdateTaxSettingsMutation()
  const numbering = settings.orderNumbering
  const country = useShopCountry()

  // null means "not touched": the field then follows the saved value, so the form never reports changes nobody made
  // (e.g. when the settings are reloaded while the tab is open).
  const [taxEdit, setTaxEdit] = useState<TaxFormState | null>(null)
  const [discountEdit, setDiscountEdit] = useState<DiscountType | null>(null)
  const [numberingForm, setNumberingForm] = useState(() => numberingToFormState(numbering))
  const [startRefused, setStartRefused] = useState(false)

  const taxForm = taxEdit ?? taxToFormState(settings)
  const discountType = discountEdit ?? settings.discountType

  const taxDirty = isTaxDirty(taxForm, settings)
  const generalDirty = discountType !== settings.discountType || isNumberingDirty(numberingForm, numbering)
  const dirty = taxDirty || generalDirty
  const invalid = isStartMissing(numberingForm) || isTaxInvalid(taxForm, country)
  const saving = mutation.isPending || taxMutation.isPending

  useUnsavedChanges(dirty)


  // Tax and the rest are separate requests. Tax goes first because it needs the confirmation; if the second request
  // fails, the first stays saved and only the remaining edits stay marked as unsaved.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!dirty || invalid || saving) {
      return
    }

    setStartRefused(false)

    if (taxDirty) {
      const newRate = effectiveTaxRate(taxForm)

      if (newRate !== savedTaxRate(settings)) {
        const confirmed = await confirm({
          title: t('workOrderSettings.tax.confirmTitle'),
          message:
            newRate !== null
              ? t('workOrderSettings.tax.confirmMessage', { percent: newRate })
              : t('workOrderSettings.tax.confirmMessageOff'),
          confirmLabel: t('workOrderSettings.tax.confirmLabel'),
        })

        if (!confirmed) {
          return
        }
      }

      try {
        await taxMutation.mutateAsync({ priceIncludesTax: taxForm.enabled, taxPercent: parseTaxPercent(taxForm.percent) })
        // Open work orders were recalculated on the server.
        queryClient.invalidateQueries({ queryKey: workOrderKeys.all })
        setTaxEdit(null)
      } catch (error) {
        toasters.error(extractErrorMessage(error, t('workOrderSettings.tax.saveError')))
        return
      }
    }

    if (generalDirty) {
      try {
        await mutation.mutateAsync({ discountType, numbering: buildNumberingUpdate(numberingForm, numbering) })
        setDiscountEdit(null)
      } catch (error) {
        if (error instanceof AxiosError && error.response?.status === 409) {
          setStartRefused(true)
          return
        }

        toasters.error(extractErrorMessage(error, t('workOrderSettings.saveError')))
        return
      }
    }

    toasters.success(t('workOrderSettings.saveSuccess'))
  }

  return (
    <Stack spacing={3}>
      <SettingsSaveButton
        form={FORM_ID}
        label={t('workOrderSettings.save')}
        disabled={!dirty || invalid}
        loading={saving}
      />

      <Box component="form" id={FORM_ID} onSubmit={handleSubmit} noValidate>
        <Stack spacing={3}>
          <TaxSettings form={taxForm} country={country} onChange={setTaxEdit} />

          <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
            <Stack spacing={2}>
              <Typography variant="h3" component="h2">
                {t('workOrderSettings.discountTypeTitle')}
              </Typography>
              <RadioGroup
                row
                aria-label={t('workOrderSettings.discountTypeTitle')}
                value={discountType}
                onChange={(event) => setDiscountEdit(event.target.value as DiscountType)}
                sx={{ gap: 4 }}
              >
                <FormControlLabel value="Percent" control={<Radio />} label={t('workOrderSettings.discountTypePercent')} />
                <FormControlLabel value="Fixed" control={<Radio />} label={t('workOrderSettings.discountTypeFixed')} />
              </RadioGroup>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {t('workOrderSettings.discountTypeHint')}
              </Typography>
            </Stack>
          </Paper>

          <NumberingSettingsCard
            kind="order"
            form={numberingForm}
            onChange={(form) => {
              setNumberingForm(form)
              setStartRefused(false)
            }}
            saved={numbering}
            startRefused={startRefused}
          />
        </Stack>
      </Box>
    </Stack>
  )
}
