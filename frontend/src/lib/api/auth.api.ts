import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'
import { AuthUser } from '@/src/stores/auth.store'

type AuthPayload = {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

export const authApi = {
  signup: async (payload: { email: string; password: string; name?: string }) => {
    const response = await api.post<ApiEnvelope<{ user: AuthUser }>>('/auth/signup', payload)
    return response.data.data.user
  },
  login: async (payload: { email: string; password: string }) => {
    const response = await api.post<ApiEnvelope<AuthPayload>>('/auth/login', payload)
    return response.data.data
  },
  logout: async (refreshToken?: string | null) => {
    await api.post('/auth/logout', { refreshToken })
  },
  session: async () => {
    const response = await api.get<ApiEnvelope<{ user: AuthUser | null }>>('/auth/session', {
      // If this 401s on public pages, do NOT trigger refresh logic.
      // We only want to refresh when the app has a known refresh token.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...( { skipAuthRefresh: true } as any ),
    })
    return response.data.data.user
  },
  forgotPassword: async (email: string) => {
    await api.post('/auth/forgot-password', { email })
  },
  resetPassword: async (token: string, password: string) => {
    await api.post('/auth/reset-password', { token, password })
  },
}
