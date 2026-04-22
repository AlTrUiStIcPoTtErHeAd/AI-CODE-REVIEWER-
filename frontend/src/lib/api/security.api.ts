import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface SecurityIssue {
  id?: string
  type?: string
  severity?: string
  title?: string
  message?: string
  file?: string
  recommendation?: string
}

export interface SecurityReport {
  id: string
  overallScore: number
  summary?: string
  issues?: SecurityIssue[]
  createdAt?: string
}

export const securityApi = {
  scan: async (payload: { code: string; repositoryId?: string; fileName?: string }) => {
    const response = await api.post<ApiEnvelope<{ report: SecurityReport }>>('/security/scan', payload)
    return response.data.data.report
  },
  getReport: async (id: string) => {
    const response = await api.get<ApiEnvelope<{ report: SecurityReport }>>(`/security/report/${id}`)
    return response.data.data.report
  },
}
