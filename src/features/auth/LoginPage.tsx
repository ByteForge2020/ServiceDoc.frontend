import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useToasters } from '../../app/toasters/useToasters'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { EmailField } from '../../components/form/EmailField'
import { FormTextField } from '../../components/form/FormTextField'
import { isValidEmail } from '../../utils/email'
import { FIELD_LIMITS } from '../../utils/fieldLimits'
import { login } from './authSlice'
import { resolveSubdomain } from './subdomain'

const subdomainName = resolveSubdomain()

export function LoginPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const toasters = useToasters()
  const accessToken = useAppSelector((state) => state.auth.accessToken)
  const status = useAppSelector((state) => state.auth.status)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (accessToken) {
    const redirectTo = (location.state as { from?: string } | null)?.from ?? '/orders'
    return <Navigate to={redirectTo} replace />
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!subdomainName || !isValidEmail(email)) {
      return
    }

    dispatch(login({ email, password, subdomainName }))
      .unwrap()
      .then(() => {
        toasters.success(t('auth.signedInSuccess'))
        navigate((location.state as { from?: string } | null)?.from ?? '/orders', { replace: true })
      })
      .catch((message: string) => toasters.error(message))
  }

  return (
    <Box
      sx={{
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="xs">
        <Paper variant="outlined" sx={{ p: 4, borderRadius: '12px' }}>
          <Stack spacing={2} component="form" onSubmit={handleSubmit}>
            <Typography variant="h3" component="h1" sx={{ textAlign: 'center' }}>
              {t('common.appName')}
            </Typography>

            <EmailField
              label={t('auth.emailLabel')}
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.email } }}
              required
            />

            <FormTextField
              label={t('auth.passwordLabel')}
              placeholder={t('auth.passwordPlaceholder')}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              slotProps={{ htmlInput: { maxLength: FIELD_LIMITS.password } }}
              required
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              loading={status === 'loading'}
              disabled={!subdomainName}
            >
              {t('auth.signIn')}
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  )
}
