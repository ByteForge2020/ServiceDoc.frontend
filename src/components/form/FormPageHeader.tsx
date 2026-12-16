import type { ReactNode } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import Box from '@mui/material/Box'
import Button, { type ButtonProps } from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface FormPageHeaderProps {
  /** Where we are, on the left: a `FormPageTitle`, or the page's own navigation (tabs). */
  leading: ReactNode
  /** The buttons on the right: put them in a `FormPageActions`. */
  actions: ReactNode
  /** Rides along under the title row inside the sticky block. */
  children?: ReactNode
}

/**
 * The header of a full-page form: where we are on the left, what can be done on the right. It sticks under the app bar,
 * so Save stays at hand however far the form scrolls. It has to sit inside the `<form>` for its Save button to submit it.
 */
export function FormPageHeader({ leading, actions, children }: FormPageHeaderProps) {
  return (
    <Box
      sx={{
        position: 'sticky',
        // The app bar's height (MUI's default toolbar: 56px on a narrow screen, 64px otherwise).
        top: { xs: 56, sm: 64 },
        zIndex: 2,
        // A solid background hides what scrolls beneath the bar.
        bgcolor: 'background.default',
        // Pulls the bar over the container's top padding so nothing shows above it when it sticks.
        mt: -4,
        pt: 4,
        // The gap to the content is the bar's own padding, so nothing shows through it while it sticks.
        pb: 3,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          pb: children ? 2 : 0,
        }}
      >
        {leading}

        {actions}
      </Box>

      {children}
    </Box>
  )
}

interface FormPageTitleProps {
  title: string
  onBack: () => void
  backAriaLabel: string
}

/** The usual `leading` of a form header: the back arrow and the page's title. */
export function FormPageTitle({ title, onBack, backAriaLabel }: FormPageTitleProps) {
  return (
    <Stack direction="row" spacing={2} sx={{ alignItems: 'center', minWidth: 0 }}>
      <IconButton onClick={onBack} aria-label={backAriaLabel}>
        <ArrowBackIcon />
      </IconButton>
      <Typography variant="h2" component="h1">
        {title}
      </Typography>
    </Stack>
  )
}

/** The row of header buttons, 8px apart. Their look comes from the theme: the same keys as everywhere else. */
export function FormPageActions({ children }: { children: ReactNode }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      {children}
    </Stack>
  )
}

/** Leaving the form: a secondary (white) key, clearly a button but quieter than the main action. */
export function FormCancelButton(props: ButtonProps) {
  return <Button variant="outlined" {...props} />
}

/** The main action: the blue key. */
export function FormSaveButton(props: ButtonProps) {
  return <Button type="submit" variant="contained" {...props} />
}
