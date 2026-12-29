import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { extractErrorMessage } from '../../../api/errorMessage'
import { useShopTimeZone } from '../../../app/shop/useShopTimeZone'
import { useToasters } from '../../../app/toasters/useToasters'
import { BrandLogo } from '../../../components/BrandLogo'
import { FormCreatableAutocomplete, type CreatableOption } from '../../../components/form/FormCreatableAutocomplete'
import { FormSelect } from '../../../components/form/FormSelect'
import { FormTextField } from '../../../components/form/FormTextField'
import { PlateField } from '../../../components/form/PlateField'
import { SelectedEntityField } from '../../../components/form/SelectedEntityField'
import { useBrandsQuery, useCreateBrandMutation } from '../../brands/queries'
import type { Customer } from '../../customers/types'
import { useCustomerVehiclesQuery, useVehicleLookupQuery } from '../../vehicles/queries'
import type { Vehicle } from '../../vehicles/types'
import { useCreateVehicleModelMutation, useModelsByBrandQuery } from '../../vehicleModels/queries'
import { FIELD_LIMITS } from '../../../utils/fieldLimits'
import { formatShopDateParts } from '../../../utils/formatShopDateTime'
import type { PlateCountry } from '../../../utils/plateMask'
import { fieldsLayout, FULL_ROW } from './fieldsLayout'
import { highlightMatch } from './highlightMatch'
import { useDebouncedValue } from './useDebouncedValue'
import { vehicleToFormState } from './vehicleFormState'

/** `customer` is absent for a vehicle of the form's own customer: picking it changes nothing about the customer. */
interface VehicleOption {
  vehicle: Vehicle
  customer?: Customer | null
}

export interface VehicleFormState {
  vehicleId: string | null
  brandId: string | null
  brandName: string
  modelId: string | null
  modelName: string
  year: number | null
  vin: string
  licensePlate: string
  /** Which country's mask the plate is typed in; saved with the plate. */
  plateCountry: PlateCountry
  /** The visit's own odometer reading (a work order's). A vehicle keeps none of its own, so only the order form shows the field. */
  mileage: string
  /** The reading of the vehicle's newest order, with that order's date: a hint under the mileage field. */
  knownMileage?: number | null
  knownMileageAt?: string | null
}

interface VehicleInformationCardProps {
  value: VehicleFormState
  onChange: (value: VehicleFormState) => void
  /** Their vehicles are what the picker lists while nothing is typed in it. */
  customerId?: string | null
  /**
   * Called with the picked vehicle's owner (null for a vehicle with none): the customer of the form becomes that one, because
   * the vehicle is found among all the shop's vehicles, not among the customer's.
   */
  onOwnerSelected?: (owner: Customer | null) => void
  /** "Replace" on the picked vehicle: the parent empties the vehicle fields and its id, the customer stays. */
  onReplace?: () => void
  /** The surrounding section carries the heading, and the short fields sit two to a row (the appointment form). */
  compact?: boolean
  /** Shows the mileage field: the visit's own reading, which only a work order has (picking a vehicle does not fill it in). */
  visitMileage?: boolean
  /** The vehicle is fixed (its own page): no picker of the customer's vehicles above the fields. */
  hideSearch?: boolean
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR + 1 - 1950 + 1 }, (_, i) => CURRENT_YEAR + 1 - i)

function vehicleLabel(vehicle: { brandName: string | null; modelName: string | null; licensePlate: string | null }) {
  return [vehicle.brandName, vehicle.modelName, vehicle.licensePlate].filter(Boolean).join(' ')
}

export function VehicleInformationCard({
  value,
  onChange,
  customerId,
  onOwnerSelected,
  onReplace,
  compact,
  visitMileage,
  hideSearch,
}: VehicleInformationCardProps) {
  const { t, i18n } = useTranslation()
  const zone = useShopTimeZone()
  const toasters = useToasters()
  const [searchInput, setSearchInput] = useState('')
  const debouncedSearch = useDebouncedValue(searchInput, 300)
  const { data: found, isFetching } = useVehicleLookupQuery(debouncedSearch)
  const { data: customerVehicles } = useCustomerVehiclesQuery(customerId ?? null)
  const isTyping = searchInput.trim().length > 0
  const options: VehicleOption[] = isTyping ? (found ?? []) : (customerVehicles ?? []).map((vehicle) => ({ vehicle }))
  const { data: brands, isLoading: brandsLoading } = useBrandsQuery()
  const { data: models, isLoading: modelsLoading } = useModelsByBrandQuery(value.brandId)
  const createBrandMutation = useCreateBrandMutation()
  const createModelMutation = useCreateVehicleModelMutation()
  const showSearch = !value.vehicleId
  const fullRow = compact ? FULL_ROW : undefined
  const knownDate = formatShopDateParts(value.knownMileageAt ?? null, zone)?.date
  const knownMileageHint =
    value.knownMileage != null
      ? t('vehicleInformation.lastKnownMileage', {
          value: value.knownMileage.toLocaleString(i18n.language),
          date: knownDate ?? '—',
        })
      : undefined

  function handleSelectVehicle(option: VehicleOption | null) {
    if (!option) {
      return
    }

    // The reading typed before the vehicle was picked is the visit's own, so it stays; the vehicle's last one is only the hint.
    onChange({ ...vehicleToFormState(option.vehicle), mileage: value.mileage })
    setSearchInput('')

    if (option.customer !== undefined) {
      onOwnerSelected?.(option.customer)
    }
  }

  function handleBrandChange(option: CreatableOption | null) {
    onChange({
      ...value,
      brandId: option?.id ?? null,
      brandName: option?.label ?? '',
      modelId: null,
      modelName: '',
    })
  }

  function handleCreateBrand(name: string) {
    createBrandMutation.mutate(name, {
      onSuccess: (brand) => {
        onChange({ ...value, brandId: brand.id, brandName: brand.name, modelId: null, modelName: '' })
      },
      onError: (error) => {
        toasters.error(extractErrorMessage(error, t('vehicleInformation.createBrandError')))
      },
    })
  }

  function handleModelChange(option: CreatableOption | null) {
    onChange({ ...value, modelId: option?.id ?? null, modelName: option?.label ?? '' })
  }

  function handleCreateModel(name: string) {
    if (!value.brandId) {
      return
    }

    createModelMutation.mutate(
      { brandId: value.brandId, name },
      {
        onSuccess: (model) => {
          onChange({ ...value, modelId: model.id, modelName: model.name })
        },
        onError: (error) => {
          toasters.error(extractErrorMessage(error, t('vehicleInformation.createModelError')))
        },
      },
    )
  }

  return (
    <Stack spacing={3}>
      {!compact && (
        <Typography variant="h4" component="h2">
          {t('vehicleInformation.title')}
        </Typography>
      )}

      <Box sx={fieldsLayout(compact)}>
        {!hideSearch && (
          <Box sx={fullRow}>
            {showSearch ? (
              <Autocomplete<VehicleOption, false, false, false>
                options={options}
                filterOptions={(all) => all}
                loading={isTyping && isFetching}
                inputValue={searchInput}
                onInputChange={(_event, newValue) => setSearchInput(newValue)}
                onChange={(_event, newValue) => handleSelectVehicle(newValue)}
                getOptionLabel={(option) => vehicleLabel(option.vehicle)}
                isOptionEqualToValue={(option, val) => option.vehicle.id === val.vehicle.id}
                noOptionsText={
                  searchInput.trim().length < 2
                    ? t('vehicleInformation.keepTyping')
                    : t('vehicleInformation.noVehiclesFound')
                }
                fullWidth
                sx={{ flex: 1, minWidth: 0 }}
                renderOption={(props, option) => {
                  const owner = option.customer ? `${option.customer.firstName} ${option.customer.lastName}`.trim() : ''
                  const showOwner = option.customer !== undefined

                  return (
                    <li {...props} key={option.vehicle.id}>
                      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <BrandLogo name={option.vehicle.brandName} size="small" />
                        <Typography variant="body1">
                          {[option.vehicle.brandName, option.vehicle.modelName].filter(Boolean).join(' ')}
                          {' / '}
                          {highlightMatch(option.vehicle.licensePlate ?? '—', debouncedSearch)}
                          {' / '}
                          {highlightMatch(option.vehicle.vin ?? '—', debouncedSearch)}
                          {showOwner && ` / ${owner || t('vehicleInformation.noOwner')}`}
                        </Typography>
                      </Stack>
                    </li>
                  )
                }}
                renderInput={(params) => (
                  <FormTextField
                    {...params}
                    label={t('vehicleInformation.searchVehicle')}
                    placeholder={t('vehicleInformation.startTyping')}
                    slotProps={{ ...params.slotProps, htmlInput: { ...params.slotProps.htmlInput, maxLength: FIELD_LIMITS.search } }}
                  />
                )}
              />
            ) : (
              <SelectedEntityField
                label={t('vehicleInformation.searchVehicle')}
                displayText={[value.brandName, value.modelName, value.licensePlate].filter(Boolean).join(' ')}
                leading={<BrandLogo name={value.brandName} size="small" />}
                onChange={() => onReplace?.()}
              />
            )}
          </Box>
        )}

        <FormCreatableAutocomplete
          label={t('vehicleInformation.brand')}
          placeholder={t('vehicleInformation.selectBrand')}
          openPlaceholder={t('vehicleInformation.searchBrand')}
          value={value.brandId ? { id: value.brandId, label: value.brandName } : null}
          options={(brands ?? []).map((brand) => ({ id: brand.id, label: brand.name }))}
          loading={brandsLoading}
          creating={createBrandMutation.isPending}
          renderLeading={(option) => <BrandLogo name={option.label} size="small" />}
          maxLength={FIELD_LIMITS.brandName}
          onChange={handleBrandChange}
          onCreate={handleCreateBrand}
        />

        <FormCreatableAutocomplete
          label={t('vehicleInformation.model')}
          placeholder={t('vehicleInformation.selectModel')}
          openPlaceholder={t('vehicleInformation.searchModel')}
          value={value.modelId ? { id: value.modelId, label: value.modelName } : null}
          options={(models ?? []).map((model) => ({ id: model.id, label: model.name }))}
          loading={modelsLoading}
          creating={createModelMutation.isPending}
          disabled={!value.brandId}
          onChange={handleModelChange}
          maxLength={FIELD_LIMITS.modelName}
          onCreate={handleCreateModel}
        />

        <FormSelect<number>
          label={t('vehicleInformation.year')}
          placeholder={t('vehicleInformation.selectYear')}
          value={value.year ?? ''}
          onChange={(year) => onChange({ ...value, year: year === '' ? null : Number(year) })}
          options={YEARS.map((year) => ({ value: year, label: String(year) }))}
          clearable
        />

        <PlateField
          label={t('vehicleInformation.plates')}
          placeholder={t('vehicleInformation.platesPlaceholder')}
          value={value.licensePlate}
          country={value.plateCountry}
          onChange={(licensePlate) => onChange({ ...value, licensePlate })}
          onCountryChange={(plateCountry) => onChange({ ...value, plateCountry })}
        />

        <FormTextField
          label={t('vehicleInformation.vin')}
          placeholder={t('vehicleInformation.vinPlaceholder')}
          value={value.vin}
          onChange={(event) => onChange({ ...value, vin: event.target.value })}
          slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.vin } }}
        />

        {visitMileage && (
          <FormTextField
            label={t('vehicleInformation.mileage')}
            placeholder={t('vehicleInformation.mileagePlaceholder')}
            value={value.mileage}
            onChange={(event) => onChange({ ...value, mileage: event.target.value.replace(/[^0-9]/g, '') })}
            slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.mileageDigits, inputMode: 'numeric' } }}
            helperText={knownMileageHint}
          />
        )}
      </Box>
    </Stack>
  )
}
