import { publicClient } from '../api/publicClient'
import type { PublicOrder } from './types'

export const publicOrdersApi = {
  get(token: string) {
    return publicClient.get<PublicOrder>(`/api/v1/public/orders/${encodeURIComponent(token)}`).then((res) => res.data)
  },
}
