'use client'

import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import { AppApiError, ApiErrorPayload } from '@/src/lib/api/types'
import { useAuthStore } from '@/src/stores/auth.store'

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api'

interface RetryConfig extends AxiosRequestConfig {
  _retry?: boolean
  skipAuthRefresh?: boolean
}

const api = axios.create({
  baseURL,
  withCredentials: true,
})

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
})

let isRefreshing = false
let pendingRequests: Array<(token: string | null) => void> = []

const flushQueue = (token: string | null) => {
  pendingRequests.forEach((resolve) => resolve(token))
  pendingRequests = []
}

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorPayload>) => {
    const original = error.config as RetryConfig | undefined
    const status = error.response?.status

    if (!original) {
      throw new AppApiError('Unexpected API error', status, error.response?.data)
    }

    if (status === 401 && !original._retry) {
      const currentRoute = typeof window !== 'undefined' ? window.location.pathname : 'server'
      const isProtectedRoute = currentRoute.startsWith('/dashboard')
      const accessTokenExists = Boolean(useAuthStore.getState().accessToken)
      const refreshToken = useAuthStore.getState().refreshToken
      const refreshTokenExists = Boolean(refreshToken)

      // Temporary debug logs
      // eslint-disable-next-line no-console
      console.log('[axios] 401 intercepted', {
        route: currentRoute,
        isProtectedRoute,
        accessTokenExists,
        refreshTokenExists,
        url: original.url,
        skipAuthRefresh: Boolean(original.skipAuthRefresh),
      })

      // If this request explicitly opts out (e.g. /auth/session on public pages), do not refresh/redirect.
      if (original.skipAuthRefresh) {
        // Public-safe 401 handling: don't refresh, don't redirect loops.
        throw new AppApiError('Unauthorized', 401, error.response?.data)
      }

      // Only refresh if we actually have a refresh token stored client-side.
      // If refresh token is only in httpOnly cookies, the app should not rely on JS refresh here.
      if (!refreshTokenExists) {
        useAuthStore.getState().clearSession()
        // Do not redirect repeatedly; only redirect if already on protected route.
        if (typeof window !== 'undefined' && isProtectedRoute) {
          window.location.href = '/login'
        }
        throw new AppApiError('Unauthorized', 401, error.response?.data)
      }

      original._retry = true

      if (isRefreshing) {
        const token = await new Promise<string | null>((resolve) => {
          pendingRequests.push(resolve)
        })
        if (token) {
          original.headers = { ...original.headers, Authorization: `Bearer ${token}` }
        }
        return api(original)
      }

      isRefreshing = true
      try {
        // eslint-disable-next-line no-console
        console.log('[axios] refresh request started', { route: currentRoute })
        const response = await refreshClient.post('/auth/refresh-token', {
          refreshToken,
        })

        const nextAccess = response.data?.data?.accessToken as string | undefined
        const nextRefresh = response.data?.data?.refreshToken as string | undefined

        useAuthStore.getState().setTokens({
          accessToken: nextAccess,
          refreshToken: nextRefresh,
        })

        flushQueue(nextAccess ?? null)

        if (nextAccess) {
          original.headers = { ...original.headers, Authorization: `Bearer ${nextAccess}` }
        }
        return api(original)
      } catch (refreshError) {
        // eslint-disable-next-line no-console
        console.log('[axios] refresh request failed', { route: currentRoute })
        useAuthStore.getState().clearSession()
        flushQueue(null)
        if (typeof window !== 'undefined' && isProtectedRoute) {
          window.location.href = '/login'
        }
        throw refreshError
      } finally {
        isRefreshing = false
      }
    }

    const payload = error.response?.data
    const message =
      payload?.message ||
      payload?.error ||
      payload?.errors?.[0]?.message ||
      error.message ||
      'Request failed'

    throw new AppApiError(message, status, payload)
  }
)

export { api }
