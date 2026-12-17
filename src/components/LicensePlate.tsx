import Box from '@mui/material/Box'
import type { Theme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { controlBorder, monoFontFamily } from '../theme'
import { plateCountryInfo, plateParts, type PlateCountry } from '../utils/plateMask'
import { PLATE_FLAGS } from './plateFlags'

// Re-exported so the customer's page, which may import nothing but this component, can name the type.
export type { PlateCountry }

interface LicensePlateProps {
  value: string
  /**
   * The format the plate was typed in. With one, a framed plate is drawn the way that country's plates look: its number,
   * the region apart where the plate rules it off, the flag and the code. Without one (a plate typed freely, or saved
   * before the country was kept) it is the plain tag.
   */
  country?: PlateCountry | null
  /**
   * `framed` is a white tag with a thin border, for a card. `plain` is the same monospaced text with no frame, a quiet
   * second line under a name in a table, where a frame on every row would turn the column into a stack of boxes.
   */
  variant?: 'framed' | 'plain'
}

// Where a country puts its flag and code: beside the region (the Russian and Kyrgyz way), at the left edge or at the right one.
type MarkPlace = 'region' | 'left' | 'right'

const MARK_PLACES: Partial<Record<PlateCountry, MarkPlace>> = {
  Russia: 'region',
  Kyrgyzstan: 'region',
  Uzbekistan: 'right',
  Belarus: 'left',
  Kazakhstan: 'left',
  Tajikistan: 'left',
  Armenia: 'left',
  Azerbaijan: 'left',
  Moldova: 'left',
  Turkmenistan: 'left',
}

const frameSx = {
  display: 'inline-flex',
  height: (theme: Theme) => theme.spacing(3),
  border: '1px solid',
  borderColor: controlBorder,
  borderRadius: '6px',
  bgcolor: 'background.paper',
} as const

/** A registration plate, so it reads as the car's identifier among plain text. */
export function LicensePlate({ value, country, variant = 'framed' }: LicensePlateProps) {
  const parts = variant === 'framed' && country ? plateParts(value, country) : null

  if (parts && country) {
    return <CountryPlate country={country} main={parts.main} region={parts.region} />
  }

  const framed = variant === 'framed'

  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', ...(framed && { ...frameSx, px: 1 }) }}>
      <PlateText>{value}</PlateText>
    </Box>
  )
}

interface CountryPlateProps {
  country: PlateCountry
  main: string
  region: string | null
}

function CountryPlate({ country, main, region }: CountryPlateProps) {
  const place = MARK_PLACES[country] ?? 'left'
  const { code } = plateCountryInfo(country)
  const regionFirst = plateCountryInfo(country).region?.at === 'start'
  const regionCell = region !== null

  const regionPart = regionCell && (
    <Box sx={{ ...cellSx, px: 0.5, minWidth: (theme) => theme.spacing(4) }}>
      <PlateText lineHeight={REGION_LINE}>{region}</PlateText>
      {place === 'region' && <PlateMark country={country} stacked={false} flagFirst={regionFirst} />}
    </Box>
  )

  return (
    <Box
      role="img"
      aria-label={[main, region, code].filter(Boolean).join(' ')}
      sx={{ ...frameSx, alignItems: 'stretch', overflow: 'hidden', whiteSpace: 'nowrap' }}
    >
      {place === 'left' && (
        <Box sx={{ ...cellSx, px: 0.5 }}>
          <PlateMark country={country} stacked />
        </Box>
      )}
      {regionFirst && regionPart}
      {regionFirst && regionCell && <PlateRule />}
      <Box sx={{ ...cellSx, px: 1 }}>
        <PlateText>{main}</PlateText>
      </Box>
      {!regionFirst && regionCell && <PlateRule />}
      {!regionFirst && regionPart}
      {place === 'right' && (
        <Box sx={{ ...cellSx, px: 0.5 }}>
          <PlateMark country={country} stacked />
        </Box>
      )}
    </Box>
  )
}

const cellSx = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' } as const

// The region and the mark share one cell of the plate's 22px inside: two lines that fit it, tighter than the variant's own.
const REGION_LINE = '11px'
const MARK_LINE = '8px'

function PlateRule() {
  return <Box aria-hidden sx={{ width: '1px', alignSelf: 'stretch', bgcolor: controlBorder }} />
}

interface PlateTextProps {
  children: string
  lineHeight?: string
}

function PlateText({ children, lineHeight }: PlateTextProps) {
  return (
    // The same quiet look as the plate's plain text in the work orders list: the overline's 600 in a monospaced face, and
    // the primary text colour, make a plate shout among the other text.
    <Typography
      variant="overline"
      sx={{ color: 'text.secondary', fontFamily: monoFontFamily, fontWeight: 400, whiteSpace: 'nowrap', lineHeight }}
    >
      {children}
    </Typography>
  )
}

interface PlateMarkProps {
  country: PlateCountry
  /** The flag over the code; otherwise side by side. */
  stacked: boolean
  flagFirst?: boolean
}

/** The flag and the country code, as printed on the plate. Decoration: the plate's label already says the code. */
function PlateMark({ country, stacked, flagFirst = false }: PlateMarkProps) {
  const Flag = PLATE_FLAGS[country]

  if (!Flag) {
    return null
  }

  const flagOnTop = stacked || flagFirst

  const flag = (
    <Box
      component={Flag}
      aria-hidden
      sx={{
        display: 'block',
        // A flag is a picture, not spacing: 14px over the code, 10px beside it.
        width: stacked ? 14 : 10,
        height: 'auto',
        borderRadius: '1px',
        boxShadow: (theme) => `0 0 0 1px ${theme.palette.divider}`,
      }}
    />
  )
  // The code is a tiny annotation by the flag, as on a real plate: smaller than the typography variants go.
  const text = (
    <Box
      component="span"
      aria-hidden
      sx={{ typography: 'overline', fontSize: 7, fontFamily: monoFontFamily, fontWeight: 400, lineHeight: MARK_LINE, color: 'text.secondary' }}
    >
      {plateCountryInfo(country).code}
    </Box>
  )

  return (
    <Box
      aria-hidden
      sx={{ display: 'inline-flex', flexDirection: stacked ? 'column' : 'row', alignItems: 'center', gap: stacked ? 0 : 0.5 }}
    >
      {flagOnTop ? flag : text}
      {flagOnTop ? text : flag}
    </Box>
  )
}
