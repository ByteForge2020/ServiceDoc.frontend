import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { theme } from '../theme'
import './i18n'
import { PublicOrderPage } from './PublicOrderPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
})

// The address is /s/<token>; a token-less or foreign path simply gets the "link does not work" page.
const [, prefix, token = ''] = window.location.pathname.split('/')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PublicOrderPage token={prefix === 's' ? decodeURIComponent(token) : ''} />
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
