import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { plateCountryInfo, type PlateCountry } from '../utils/plateMask'
import { PLATE_FLAGS } from './plateFlags'

interface PlateCountryMarkProps {
  country: PlateCountry
  /** The country's name: what a screen reader and the tooltip say, since the plate shows only a code. */
  name: string
}

/** The country mark of a plate: the flag over the country code ("RUS", "BY"). "No mask" has no mark, only its name. */
export function PlateCountryMark({ country, name }: PlateCountryMarkProps) {
  const Flag = PLATE_FLAGS[country]

  if (!Flag) {
    return <Typography variant="body1">{name}</Typography>
  }

  return (
    <Box role="img" aria-label={name} title={name} sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box
        component={Flag}
        aria-hidden
        // The flag is an icon-sized glyph: 20px, the middle step of the icon sizes (16 / 20 / 24), not a gap on the spacing scale.
        sx={{ display: 'block', width: (theme) => theme.spacing(2.5), height: 'auto', borderRadius: '2px', boxShadow: (theme) => `0 0 0 1px ${theme.palette.divider}` }}
      />
      <Typography variant="overline" component="span" aria-hidden sx={{ color: 'text.primary' }}>
        {plateCountryInfo(country).code}
      </Typography>
    </Box>
  )
}
