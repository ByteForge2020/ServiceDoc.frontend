import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** A registration plate as a small framed tag, so it reads as the car's identifier among plain text. */
export function LicensePlate({ value }: { value: string }) {
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: (theme) => theme.spacing(3),
        px: 1,
        border: '1px solid',
        borderColor: 'text.disabled',
        borderRadius: '6px',
        bgcolor: 'background.paper',
      }}
    >
      <Typography variant="overline" sx={{ color: 'text.primary' }}>
        {value}
      </Typography>
    </Box>
  )
}
