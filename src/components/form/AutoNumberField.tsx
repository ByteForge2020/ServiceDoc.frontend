import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'
import { FormTextField } from './FormTextField'

interface AutoNumberFieldProps {
  label: string
  /** The number the new work order or appointment would get now. */
  value: string
  /** Why it is only a preview (the final number is assigned when it is saved). */
  hint: string
}

/**
 * The number field of a work order or appointment being created under automatic numbering: locked, showing the number it
 * would get now. The hint is a tooltip rather than permanent text under the field.
 */
export function AutoNumberField({ label, value, hint }: AutoNumberFieldProps) {
  return (
    // A disabled input gets no hover events itself, so the tooltip sits on a wrapper around the whole field.
    <Tooltip title={hint} placement="top-start">
      <Box>
        <FormTextField
          label={label}
          value={value}
          disabled
          slotProps={{
            input: {
              endAdornment: (
                <InputAdornment position="end">
                  <InfoOutlinedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>
    </Tooltip>
  )
}
