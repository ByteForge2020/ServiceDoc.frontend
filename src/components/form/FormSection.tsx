import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import { alpha } from '@mui/material/styles'
import Typography from '@mui/material/Typography'

interface FormSectionProps {
  /** An outlined MUI icon: it sits in a soft blue tile and helps the eye find the block when scanning the page. */
  icon: ReactNode
  title: string
  /** A short line under the title explaining what the block is for. */
  description?: string
  /** Marks the whole block as required (a red asterisk after the title) instead of one lone field inside it. */
  required?: boolean
  /** Drawn without a card of its own, for a parent card that holds several sections and separates them itself. */
  embedded?: boolean
  children: ReactNode
}

/** A card of a full-page form: an icon tile and a heading on top, the fields below. */
export function FormSection({ icon, title, description, required, embedded, children }: FormSectionProps) {
  const content = (
    <Stack spacing={3}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Box
          aria-hidden
          sx={{
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            width: 36,
            height: 36,
            borderRadius: '10px',
            color: 'primary.dark',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
            '& svg': { fontSize: 20 },
          }}
        >
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h2">
            {title}
            {required && (
              <Box component="span" aria-hidden sx={{ color: 'error.main' }}>
                {' *'}
              </Box>
            )}
          </Typography>
          {description && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {description}
            </Typography>
          )}
        </Box>
      </Stack>

      {children}
    </Stack>
  )

  if (embedded) {
    return (
      <Box component="section" sx={{ p: { xs: 2.5, md: 4 } }}>
        {content}
      </Box>
    )
  }

  return (
    <Paper variant="outlined" component="section" sx={{ p: { xs: 2.5, md: 4 }, borderRadius: '12px' }}>
      {content}
    </Paper>
  )
}
