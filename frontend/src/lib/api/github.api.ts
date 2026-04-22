import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export const githubApi = {
  authUrl: async () => {
    const response = await api.get<ApiEnvelope<{ url: string }>>('/github/auth')
    return response.data.data.url
  },
  connect: async (code: string) => {
    const response = await api.post<ApiEnvelope<{ token: string }>>('/github/connect', { code })
    return response.data.data.token
  },
  // TODO: backend missing GET /github/repos and GET /github/pull-requests/:repoId.
}
