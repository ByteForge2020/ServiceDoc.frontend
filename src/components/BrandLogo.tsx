import { useState } from 'react'
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined'
import Box from '@mui/material/Box'
import { alpha } from '@mui/material/styles'
import { brandLogoUrl } from '../utils/brandLogo'

type BrandLogoSize = 'small' | 'compact' | 'medium' | 'large'

// Side of the square tile in theme spacing units. `compact` (28 px) is off the spacing scale on purpose: a trial for the
// work orders table, where 24 px looks small beside two lines of text and 32 px looks heavy.
const TILE: Record<BrandLogoSize, number> = { small: 3, compact: 3.5, medium: 4, large: 6 }

interface BrandLogoProps {
  name: string | null | undefined
  size?: BrandLogoSize
}

/**
 * The brand's emblem in a small white tile with a thin frame, the emblem filling it almost edge to edge. A brand with no logo
 * in the set (a shop's own spelling, a rare make) gets its initial on a soft tint, or a car when there is no brand at all, so
 * a column of these keeps its rhythm. Decorative: the brand's name is always written next to it.
 */
export function BrandLogo({ name, size = 'medium' }: BrandLogoProps) {
  const url = brandLogoUrl(name)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = url !== null && url !== failedUrl
  const initial = name?.trim().charAt(0).toUpperCase()

  return (
    <Box
      aria-hidden="true"
      sx={(theme) => ({
        boxSizing: 'border-box',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: theme.spacing(TILE[size]),
        height: theme.spacing(TILE[size]),
        borderRadius: '6px',
        overflow: 'hidden',
        ...(showImage
          ? { bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', p: '1px' }
          : {
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              color: 'primary.dark',
              ...theme.typography.body2,
              fontWeight: 600,
            }),
      })}
    >
      {showImage ? (
        <Box
          component="img"
          src={url}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(url)}
          sx={{ display: 'block', maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
        />
      ) : (
        (initial || <DirectionsCarOutlinedIcon fontSize="small" />)
      )}
    </Box>
  )
}
