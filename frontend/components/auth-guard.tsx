'use client'

import { ReactNode } from 'react'
import { useAuthStore } from '@/src/stores/auth.store'

export function AuthGuard({ children }: { children: ReactNode }) {
  const isHydrated = useAuthStore((s) => s.isHydrated)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (!isHydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-cyan/30 border-t-cyan rounded-full animate-spin" />
      </div>
    )
  }

  return <>{children}</>
}
