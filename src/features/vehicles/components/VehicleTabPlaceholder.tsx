import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

/** A tab that is not built yet: one quiet line, in the frame its content will sit in. */
export function VehicleTabPlaceholder({ message }: { message: string }) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: '12px', p: 4, textAlign: 'center' }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {message}
      </Typography>
    </Paper>
  )
}
