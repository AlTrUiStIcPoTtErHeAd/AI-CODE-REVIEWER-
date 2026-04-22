import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface Repository {
  id: string
  name: string
  description?: string | null
  mainLanguage?: string | null
  stars?: number
  forks?: number
  updatedAt?: string
  visibility?: string
  githubUrl?: string | null
}

export const repositoriesApi = {
  getAll: async () => {
    const response = await api.get<ApiEnvelope<{ repositories: Repository[] }>>('/repositories')
    return response.data.data.repositories
  },
  getById: async (id: string) => {
    const response = await api.get<ApiEnvelope<{ repository: Repository }>>(`/repositories/${id}`)
    return response.data.data.repository
  },
  connect: async (githubUrl: string, visibility?: string) => {
    const response = await api.post<ApiEnvelope<{ repository: Repository }>>('/repositories/connect', {
      githubUrl,
      visibility,
    })
    return response.data.data.repository
  },
  upload: async (file: File) => {
    const formData = new FormData()
    formData.append('repository', file)
    const response = await api.post<ApiEnvelope<{ repository: Repository }>>('/repositories/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data.data.repository
  },
  remove: async (id: string) => {
    await api.delete(`/repositories/${id}`)
  },
  search: async (query: string) => {
    const response = await api.get<ApiEnvelope<{ repositories: Repository[] }>>('/repositories/search', {
      params: { q: query },
    })
    return response.data.data.repositories
  },
  commits: async (id: string) => {
    const response = await api.get<ApiEnvelope<{ commits: any[] }>>(`/repositories/${id}/commits`)
    return response.data.data.commits
  },
}
