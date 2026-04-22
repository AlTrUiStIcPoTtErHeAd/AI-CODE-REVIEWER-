'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useSessionQuery } from '@/src/hooks/api/useAuth'
import { useAuthStore } from '@/src/stores/auth.store'
import { useRealtime } from '@/src/hooks/useRealtime'

const protectedPrefixes = ['/dashboard']

export function AuthBootstrap() {
  const pathname = usePathname()
  const router = useRouter()
  const isHydrated = useAuthStore((s) => s.isHydrated)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const accessToken = useAuthStore((s) => s.accessToken)
  const refreshToken = useAuthStore((s) => s.refreshToken)
  const hasCheckedSession = useAuthStore((s) => s.hasCheckedSession)
  const setSession = useAuthStore((s) => s.setSession)
  const clearSession = useAuthStore((s) => s.clearSession)
  const setHasCheckedSession = useAuthStore((s) => s.setHasCheckedSession)
  const isProtectedRoute = protectedPrefixes.some((prefix) => pathname.startsWith(prefix))

  const shouldCheckSession =
    isHydrated &&
    !hasCheckedSession &&
    // Only run the session request once per app load, and only when it makes sense:
    // - protected route needs auth, OR
    // - we have a token stored locally (access/refresh) and want to restore user.
    (isProtectedRoute || Boolean(accessToken) || Boolean(refreshToken))

  const sessionQuery = useSessionQuery()

  useRealtime()

  useEffect(() => {
    // Temporary debug logs
    // eslint-disable-next-line no-console
    console.log('[AuthBootstrap]', {
      route: pathname,
      protected: isProtectedRoute,
      accessTokenExists: Boolean(accessToken),
      refreshTokenExists: Boolean(refreshToken),
      shouldCheckSession,
      hasCheckedSession,
    })
  }, [accessToken, hasCheckedSession, isProtectedRoute, pathname, refreshToken, shouldCheckSession])

  useEffect(() => {
    if (!shouldCheckSession) return
    if (sessionQuery.isLoading) return

    if (sessionQuery.data) {
      setSession({ user: sessionQuery.data })
    } else {
      clearSession()
    }
    setHasCheckedSession(true)
  }, [clearSession, sessionQuery.data, sessionQuery.isLoading, setHasCheckedSession, setSession, shouldCheckSession])

  useEffect(() => {
    if (!isHydrated) return
    if (isProtectedRoute && !isAuthenticated) {
      router.replace('/login')
    }
  }, [isAuthenticated, isHydrated, isProtectedRoute, router])

  return null
}
