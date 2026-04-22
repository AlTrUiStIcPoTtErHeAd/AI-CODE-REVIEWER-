'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { subscriptionsApi } from '@/src/lib/api/subscriptions.api'

export const useSubscriptionQuery = () =>
  useQuery({
    queryKey: ['subscriptions', 'current'],
    queryFn: subscriptionsApi.current,
  })

export const useSubscriptionUsageQuery = () =>
  useQuery({
    queryKey: ['subscriptions', 'usage'],
    queryFn: subscriptionsApi.usage,
  })

export const useUpgradeSubscriptionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: subscriptionsApi.upgrade,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions', 'current'] })
      queryClient.invalidateQueries({ queryKey: ['subscriptions', 'usage'] })
    },
  })
}
