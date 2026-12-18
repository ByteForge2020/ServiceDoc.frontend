import type { ChangeEvent } from 'react'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import { usePlateMaskAvailable } from '../../app/shop/usePlateMask'
import { FIELD_LIMITS } from '../../utils/fieldLimits'
import { PLATE_COUNTRY_KEYS, formatPlate, isPlateFitting, platePlaceholder, type PlateCountry } from '../../utils/plateMask'
import { PlateCountryMark } from '../PlateCountryMark'
import { FormSelect } from './FormSelect'
import { FormTextField } from './FormTextField'

interface PlateFieldProps {
  label: string
  placeholder: string
  value: string
  country: PlateCountry
  onChange: (value: string) => void
  onCountryChange: (country: PlateCountry) => void
}

/**
 * A registration plate with the mask of a country picked beside it. Only the shops of Russia get the picker and the mask;
 * the others type the plate freely, as before.
 *
 * A plate saved without a mask can be longer or of another shape than the mask the field opens with: it is shown as it
 * is, flagged, and may be edited freely until it fits (or the mask is turned off); the form must not save it meanwhile.
 */
export function PlateField({ label, placeholder, value, country, onChange, onCountryChange }: PlateFieldProps) {
  const { t } = useTranslation()
  const maskAvailable = usePlateMaskAvailable()
  const activeCountry = maskAvailable ? country : 'None'
  const masked = activeCountry !== 'None'
  const fits = isPlateFitting(value, activeCountry)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const raw = input.value

    if (!masked) {
      onChange(raw)
      return
    }

    const formatted = formatPlate(raw, activeCountry)

    if (formatted.dropped > 0 && !fits) {
      onChange(raw.toUpperCase())
      return
    }

    const placesBeforeCaret = formatPlate(raw.slice(0, input.selectionStart ?? raw.length), activeCountry).placeEnds.length
    const caret = placesBeforeCaret === 0 ? 0 : formatted.placeEnds[Math.min(placesBeforeCaret, formatted.placeEnds.length) - 1] ?? 0

    onChange(formatted.text)
    // The text is rewritten, which would throw the caret to the end: an edit in the middle keeps its place.
    requestAnimationFrame(() => input.setSelectionRange(caret, caret))
  }

  const textField = (
    <FormTextField
      label={label}
      placeholder={platePlaceholder(activeCountry) ?? placeholder}
      value={masked && fits ? formatPlate(value, activeCountry).text : value}
      onChange={handleChange}
      error={!fits}
      helperText={fits ? undefined : t('vehicleInformation.plateMismatch')}
      slotProps={{
        htmlInput: { maxLength: FIELD_LIMITS.licensePlate, autoCapitalize: masked ? 'characters' : undefined },
        // Out of the flow, so a message does not push the fields below it down (it sits in the gap between the rows).
        formHelperText: { sx: { position: 'absolute', top: '100%', left: 0, m: 0, mt: 0.5, whiteSpace: 'nowrap' } },
      }}
    />
  )

  if (!maskAvailable) {
    return textField
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
      {textField}
      <FormSelect<PlateCountry>
        label={t('vehicleInformation.plateCountry')}
        value={country}
        onChange={(picked) => picked !== '' && onCountryChange(picked)}
        options={PLATE_COUNTRY_KEYS.map((key) => {
          const name = t(`plateCountries.${key}`)
          return { value: key, label: name, content: <PlateCountryMark country={key} name={name} /> }
        })}
        sx={{ flex: '0 0 auto', width: (theme) => theme.spacing(10) }}
        selectSx={{
          // As high as the plate's own field beside it (38px, the height of a form field).
          height: (theme) => theme.spacing(4.75),
          '&& .MuiSelect-select': {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            boxSizing: 'border-box',
            // The arrow counts as the right edge: the mark is centred between the left edge and the arrow's glyph.
            py: 0,
            pl: 0,
            pr: 3,
          },
        }}
      />
    </Stack>
  )
}
