import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface ReviewIssue {
  id: string
  line: number
  message: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  type: string
  suggestedFix?: string | null
  correctedCode?: string | null
}

export interface Review {
  id: string
  mode: string
  summary?: string | null
  walkthrough?: string | null
  verdict?: string | null
  overallScore: number
  qualityScore: number
  readabilityScore: number
  securityScore: number
  maintainabilityScore: number
  bugProbability: number
  status: string
  createdAt: string
  repository?: { name: string } | null
  issues?: ReviewIssue[]
}

export const reviewsApi = {
  generate: async (payload: { code: string; mode: string; repositoryId?: string; fileName?: string }) => {
    const response = await api.post<ApiEnvelope<{ review: Review }>>('/reviews/generate', payload)
    return response.data.data.review
  },
  reviewPr: async (payload: { repositoryId: string; pullRequestId: number; mode: string }) => {
    const response = await api.post<ApiEnvelope<{ review: Review }>>('/reviews/pr', payload)
    return response.data.data.review
  },
  getById: async (id: string) => {
    const response = await api.get<ApiEnvelope<{ review: Review }>>(`/reviews/${id}`)
    return response.data.data.review
  },
  getHistory: async () => {
    const response = await api.get<ApiEnvelope<{ history: Review[] }>>('/reviews/history')
    return response.data.data.history
  },
}
