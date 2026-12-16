import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import { isAxiosError } from 'axios'
import { useTranslation } from 'react-i18next'
import { PublicOrderProblem } from './PublicOrderProblem'
import { PublicOrderSkeleton } from './PublicOrderSkeleton'
import { PublicOrderView } from './PublicOrderView'
import { usePublicOrderQuery } from './queries'
import { usePublicOrderLanguage, usePublicPageTitle } from './usePublicPageSetup'

interface PublicOrderPageProps {
  /** The secret of the address (`/s/<token>`); empty when the address has none. */
  token: string
}

/**
 * What a customer opens from the short link their shop sent: no sign-in, no app chrome, one narrow column that reads well
 * on a phone. It is its own entry (`public.html`), apart from the staff app, and talks to the server through the public
 * client only.
 */
export function PublicOrderPage({ token }: PublicOrderPageProps) {
  const { t } = useTranslation()
  const { data: order, isPending, error, refetch } = usePublicOrderQuery(token)

  usePublicOrderLanguage(order?.languageCode)
  usePublicPageTitle(order ? t('publicOrder.documentTitle', { number: order.orderNumber, shop: order.shop.name }) : t('publicOrder.title'))

  const status = isAxiosError(error) ? error.response?.status : undefined
  const hasToken = token !== ''

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default', py: { xs: 3, sm: 6 }, px: { xs: 2, sm: 3 } }}>
      <Container maxWidth="sm" disableGutters>
        {hasToken && isPending ? (
          <PublicOrderSkeleton />
        ) : order ? (
          <PublicOrderView order={order} />
        ) : (
          <PublicOrderProblem
            kind={!hasToken || status === 404 ? 'notFound' : status === 429 ? 'tooMany' : 'failed'}
            onRetry={() => void refetch()}
          />
        )}
      </Container>
    </Box>
  )
}
