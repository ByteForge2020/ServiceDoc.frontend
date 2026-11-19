import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { NumberingSettings, NumberPrefixType } from '../../../app/shop/shopApi'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { FormSelect, type FormSelectOption } from '../../../components/form/FormSelect'
import { FormTextField } from '../../../components/form/FormTextField'
import { ToggleSwitch } from '../../../components/form/ToggleSwitch'
import {
  CUSTOM_PREFIX_MAX_LENGTH,
  MANUAL_NUMBER_MAX_LENGTH,
  START_NUMBER_MAX_DIGITS,
  buildNumberPrefix,
  parseStartNumber,
  sanitizeStartNumber,
} from '../../../utils/numbering'
import { isStartMissing, startFieldText, type NumberingFormState } from './numberingForm'

const PREFIX_TYPE_WIDTH = 240
const PREFIX_WIDTH = 200
const START_WIDTH = 200

interface NumberingSettingsCardProps {
  /** Whose numbering this is: decides the wording. */
  kind: 'order' | 'appointment'
  form: NumberingFormState
  onChange: (form: NumberingFormState) => void
  /** The numbering as saved: its next number is what the start field shows until it is edited. */
  saved: NumberingSettings
  /** The server refused the start (numbers at or above it already exist): shown until the start is edited. */
  startRefused: boolean
}

/**
 * The automatic numbering setting of work orders or appointments: the switch on its own row, under it the prefix (a kind and,
 * for a custom one, its text) and the next number, and under those a preview of the number the next record will get. Used
 * by both settings tabs, so the fields sit in the same place on both.
 */
export function NumberingSettingsCard({ kind, form, onChange, saved, startRefused }: NumberingSettingsCardProps) {
  const { t } = useTranslation()
  const zone = useShopTimeZone()

  const startText = startFieldText(form, saved)

  // The shop's numbers may already have grown past 9 digits: the value shown must stay editable.
  const startMaxDigits = Math.max(START_NUMBER_MAX_DIGITS, String(saved.nextNumber).length)

  const parsedStart = parseStartNumber(startText)
  const prefix = buildNumberPrefix(form.prefixType, form.customPrefix, zone)
  const exampleNumber = parsedStart !== null ? `${prefix}${parsedStart}` : null

  const startError = isStartMissing(form)
    ? t('numbering.startFromRequired')
    : startRefused
      ? t('numbering.startFromTooLow', { min: saved.nextNumber })
      : null

  const prefixTypeOptions: FormSelectOption<NumberPrefixType>[] = [
    { value: 'Custom', label: t('numbering.prefixTypeCustom') },
    { value: 'CurrentYear', label: t('numbering.prefixTypeCurrentYear') },
    { value: 'CurrentMonthYear', label: t('numbering.prefixTypeCurrentMonthYear') },
  ]

  return (
    <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
      <Stack spacing={3}>
        <Typography variant="h3" component="h2">
          {t(`numbering.${kind}.title`)}
        </Typography>

        <ToggleSwitch
          checked={form.enabled}
          onChange={(enabled) => onChange({ ...form, enabled })}
          label={t(`numbering.${kind}.autoNumbering`)}
        />

        <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start', flexWrap: 'wrap', rowGap: 2 }}>
          <Box sx={{ width: PREFIX_TYPE_WIDTH }}>
            <FormSelect<NumberPrefixType>
              label={t('numbering.prefixType')}
              value={form.prefixType}
              onChange={(prefixType) => prefixType && onChange({ ...form, prefixType })}
              options={prefixTypeOptions}
              disabled={!form.enabled}
            />
          </Box>
          <Box sx={{ width: PREFIX_WIDTH }}>
            {/* A year / month prefix is worked out, so it is shown but cannot be typed over. */}
            <FormTextField
              label={t('numbering.prefix')}
              placeholder={t(`numbering.${kind}.prefixPlaceholder`)}
              value={form.prefixType === 'Custom' ? form.customPrefix : prefix}
              onChange={(event) => onChange({ ...form, customPrefix: event.target.value.slice(0, CUSTOM_PREFIX_MAX_LENGTH) })}
              disabled={!form.enabled || form.prefixType !== 'Custom'}
              slotProps={{ htmlInput: { maxLength: CUSTOM_PREFIX_MAX_LENGTH } }}
            />
          </Box>
          <Box sx={{ width: START_WIDTH }}>
            <FormTextField
              label={t('numbering.startFrom')}
              value={startText}
              onChange={(event) => onChange({ ...form, start: sanitizeStartNumber(event.target.value, startMaxDigits) })}
              disabled={!form.enabled}
              error={startError !== null}
              // The error is spelled out under the fields; the range stays here while there is none.
              helperText={form.enabled && startError === null ? t('numbering.startFromHint', { max: '999 999 999' }) : undefined}
              // The digit limit is applied by the sanitizer, after stray characters and leading zeros are dropped.
              slotProps={{ htmlInput: { inputMode: 'numeric' } }}
            />
          </Box>
        </Stack>

        {/* What the next one will be called, kept in one place so it is the first thing the eye lands on after the fields. */}
        <Box sx={{ bgcolor: 'action.hover', borderRadius: '8px', px: 2, py: 1.5 }} aria-live="polite">
          <Stack spacing={0.5}>
            {startError ? (
              <Typography variant="body2" sx={{ color: 'error.main' }}>
                {startError}
              </Typography>
            ) : form.enabled ? (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t(`numbering.${kind}.example`)}{' '}
                <Box component="strong" sx={{ color: 'text.primary', fontWeight: 600 }}>
                  {exampleNumber}
                </Box>
              </Typography>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t(`numbering.${kind}.manualHint`, { max: MANUAL_NUMBER_MAX_LENGTH })}
              </Typography>
            )}
            <Typography variant="caption">{t(`numbering.${kind}.appliesToNew`)}</Typography>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}
