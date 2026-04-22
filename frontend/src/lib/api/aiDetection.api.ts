import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface AiDetectionResult {
  id: string
  summary?: string
  classification?: string
  humanPercentage: number
  aiPercentage: number
  overallScore: number
  sections?: Array<{ section: string; label?: string; confidence?: number }>
}

export const aiDetectionApi = {
  analyze: async (payload: { code: string; repositoryId?: string }) => {
    const response = await api.post<ApiEnvelope<{ analysis: AiDetectionResult }>>(
      '/ai-detection/analyze',
      payload
    )
    return response.data.data.analysis
  },
  getById: async (id: string) => {
    const response = await api.get<ApiEnvelope<{ analysis: AiDetectionResult }>>(`/ai-detection/${id}`)
    return response.data.data.analysis
  },
}
