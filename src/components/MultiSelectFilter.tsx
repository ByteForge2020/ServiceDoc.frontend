import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

const DEFAULT_WIDTH = 280
const MIN_WIDTH = 160
// The dot of an option that has a colour is this wide, with the gap after it.
const DOT_SIZE = 8

export interface FilterOption {
  id: string
  name: string
  /** A key of the theme palette (e.g. "success"): the option gets a dot of that colour, the same that marks it elsewhere. */
  color?: string
}

interface MultiSelectFilterProps {
  /** The field's accessible name, e.g. "Select service bays". */
  ariaLabel: string
  /** What the field says while nothing is picked, which means everything is shown, e.g. "All service bays". */
  allLabel: string
  options: FilterOption[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  /** How wide the field is, at most; it narrows (down to a point) when a crowded row needs the room. */
  width?: number
}

function ColorDot({ color }: { color: string }) {
  return (
    <Box
      aria-hidden
      sx={{ width: DOT_SIZE, height: DOT_SIZE, flexShrink: 0, borderRadius: '50%', bgcolor: `${color}.main` }}
    />
  )
}

/**
 * A dropdown to pick several of the options with checkboxes, as a filter: nothing picked means everything is shown. The
 * field shows the first pick and how many more, so it keeps its size however many are picked. Used for the occupancy
 * calendar's technicians and service bays, and the appointments' statuses.
 */
export function MultiSelectFilter({
  ariaLabel,
  allLabel,
  options,
  selectedIds,
  onChange,
  width = DEFAULT_WIDTH,
}: MultiSelectFilterProps) {
  // In the order they were picked: the first one is what the field shows.
  const selected = selectedIds
    .map((id) => options.find((option) => option.id === id))
    .filter((option): option is FilterOption => option !== undefined)

  return (
    <Autocomplete
      multiple
      size="small"
      disableCloseOnSelect
      options={options}
      value={selected}
      getOptionLabel={(option) => option.name}
      getOptionKey={(option) => option.id}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      onChange={(_event, value) => onChange(value.map((option) => option.id))}
      // The list is as wide as its longest row (never narrower than the field) and grows to the left, where the room is: a
      // field at the right edge of the app bar is narrower than a row with a checkbox and a dot, and the name would wrap.
      slotProps={{ popper: { placement: 'bottom-end', style: { width: 'fit-content', minWidth: width } } }}
      renderOption={(props, option, { selected: isSelected }) => {
        const { key, ...optionProps } = props

        return (
          <li key={key} {...optionProps} style={{ ...optionProps.style, whiteSpace: 'nowrap' }}>
            <Checkbox size="small" checked={isSelected} tabIndex={-1} disableRipple sx={{ mr: 1 }} />
            {option.color && (
              <Box sx={{ mr: 1, display: 'flex' }}>
                <ColorDot color={option.color} />
              </Box>
            )}
            {option.name}
          </li>
        )
      }}
      // The first pick and how many more: one short line, so the field keeps its size however many are picked.
      renderValue={(value) => (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0, pl: 0.5 }}>
          {value[0].color && <ColorDot color={value[0].color} />}
          <Typography variant="body2" noWrap sx={{ minWidth: 0 }}>
            {value[0].name}
          </Typography>
          {value.length > 1 && (
            <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }}>
              {`+${value.length - 1}`}
            </Typography>
          )}
        </Stack>
      )}
      // No label: nothing picked means everything is shown, so the field reads as that value ("All service bays"),
      // in the text colour, not as a greyed-out hint that looks disabled.
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={selectedIds.length === 0 ? allLabel : ''}
          slotProps={{
            ...params.slotProps,
            htmlInput: { ...params.slotProps.htmlInput, 'aria-label': ariaLabel },
          }}
          sx={{ '& input::placeholder': { color: 'text.primary', opacity: 1 } }}
        />
      )}
      // 38px: as high as the buttons it stands beside.
      sx={{
        width,
        flexShrink: 1,
        minWidth: MIN_WIDTH,
        '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap', minHeight: 38 },
        // MUI keeps a 30px box (and its paddings) for typing beside the value; with a pick shown that room is the value's, and
        // the name would be cut while there is space left in the field.
        ...(selected.length > 0 && {
          '&& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': { minWidth: 8, paddingLeft: 0, paddingRight: 0 },
        }),
      }}
    />
  )
}
