import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface DashboardStats {
  totalRepositories: number
  totalReviews: number
  averageQualityScore: number
  averageSecurityScore: number
  averageAIDependencyScore: number
  totalIssuesFound: number
}

export interface TrendPoint {
  date: string
  count: number
  averageScore: number
}

export interface ContributorPoint {
  userId: string
  name: string
  reviewsCount: number
  averageScore: number
}

export const analyticsApi = {
  dashboard: async () => {
    const response = await api.get<ApiEnvelope<{ stats: DashboardStats }>>('/analytics/dashboard')
    return response.data.data.stats
  },
  trends: async (period: 'weekly' | 'monthly' = 'weekly') => {
    const response = await api.get<ApiEnvelope<{ trends: TrendPoint[] }>>('/analytics/trends', {
      params: { period },
    })
    return response.data.data.trends
  },
  team: async (teamId: string) => {
    const response = await api.get<ApiEnvelope<{ contributors: ContributorPoint[] }>>(
      `/analytics/team/${teamId}`
    )
    return response.data.data.contributors
  },
  // TODO: backend missing /analytics/repository/:id; adapt with dashboard/trends for now.
}
