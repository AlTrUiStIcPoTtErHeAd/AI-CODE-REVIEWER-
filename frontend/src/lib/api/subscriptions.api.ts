import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface Subscription {
  id: string
  plan: 'FREE' | 'PRO' | 'ENTERPRISE'
  reviewsUsed: number
  reposUsed: number
  createdAt: string
  updatedAt: string
}

export const subscriptionsApi = {
  current: async () => {
    const response = await api.get<ApiEnvelope<{ subscription: Subscription }>>('/subscriptions/current')
    return response.data.data.subscription
  },
  usage: async () => {
    const response = await api.get<ApiEnvelope<{ usage: { reviewsUsed: number; reposUsed: number; plan: string } }>>(
      '/subscriptions/usage'
    )
    return response.data.data.usage
  },
  upgrade: async (plan: 'FREE' | 'PRO' | 'ENTERPRISE') => {
    const response = await api.post<ApiEnvelope<{ subscription: Subscription }>>('/subscriptions/upgrade', { plan })
    return response.data.data.subscription
  },
}
