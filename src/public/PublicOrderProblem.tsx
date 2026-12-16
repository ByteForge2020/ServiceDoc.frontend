import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'

interface PublicOrderProblemProps {
  kind: 'notFound' | 'tooMany' | 'failed'
  onRetry: () => void
}

/** A revoked or mistyped link says so in plain words; the shop is not known here, so there is no phone to offer. */
export function PublicOrderProblem({ kind, onRetry }: PublicOrderProblemProps) {
  const { t } = useTranslation()

  return (
    <Stack spacing={2} sx={{ pt: { xs: 6, sm: 8 } }}>
      <Typography variant="h2" component="h1">
        {t(`publicOrder.problem.${kind}.title`)}
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary' }}>
        {t(`publicOrder.problem.${kind}.text`)}
      </Typography>
      {kind !== 'notFound' && (
        <Box>
          <Button variant="outlined" onClick={onRetry}>
            {t('publicOrder.problem.retry')}
          </Button>
        </Box>
      )}
    </Stack>
  )
}
