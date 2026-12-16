import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'

/** The shape of the page while it loads: the heading, then a sheet with a few lines. */
export function PublicOrderSkeleton() {
  return (
    <Stack spacing={4} aria-busy>
      <Stack spacing={1}>
        <Skeleton variant="text" width="30%" />
        <Skeleton variant="text" width="70%" height={38} />
        <Skeleton variant="text" width="45%" />
      </Stack>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" />
          <Skeleton variant="text" />
          <Skeleton variant="text" width="80%" />
        </Stack>
      </Paper>
    </Stack>
  )
}
