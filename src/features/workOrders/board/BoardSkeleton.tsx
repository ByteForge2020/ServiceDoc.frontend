import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import { laneSurface } from '../../../theme'
import { BOARD_CHROME, BOARD_MIN_HEIGHT, COLUMN_MIN_WIDTH } from './boardLayout'

const LANES = 4
const CARDS = 3

/** The lanes with grey cards while the first board loads, so the page keeps its shape and nothing jumps when it arrives. */
export function BoardSkeleton() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: `minmax(${COLUMN_MIN_WIDTH}px, 1fr)`,
        gridTemplateRows: 'minmax(0, 1fr)',
        gap: 2,
        height: `calc(100dvh - ${BOARD_CHROME}px)`,
        minHeight: BOARD_MIN_HEIGHT,
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: LANES }, (_, lane) => (
        <Stack key={lane} spacing={1} sx={{ p: 1, borderRadius: '16px', bgcolor: laneSurface }}>
          <Skeleton variant="text" width="50%" sx={{ mx: 1, my: 1 }} />
          {Array.from({ length: CARDS - (lane % 2) }, (_, card) => (
            <Skeleton key={card} variant="rounded" height={128} sx={{ borderRadius: '12px' }} />
          ))}
        </Stack>
      ))}
    </Box>
  )
}
