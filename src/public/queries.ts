import { useQuery } from '@tanstack/react-query'
import { publicOrdersApi } from './api'

export function usePublicOrderQuery(token: string) {
  return useQuery({
    queryKey: ['publicOrder', token],
    queryFn: () => publicOrdersApi.get(token),
    enabled: token !== '',
    // A revoked link answers 404 for good, and the page explains it: no retry and no toast.
    retry: false,
    meta: { skipErrorToast: true },
  })
}
