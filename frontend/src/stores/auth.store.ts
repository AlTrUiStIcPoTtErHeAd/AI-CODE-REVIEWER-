'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  id: string
  email: string
  name?: string | null
  role?: string
  isVerified?: boolean
  createdAt?: string
}

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isHydrated: boolean
  hasCheckedSession: boolean
  setSession: (payload: { user: AuthUser; accessToken?: string; refreshToken?: string }) => void
  setTokens: (payload: { accessToken?: string; refreshToken?: string }) => void
  clearSession: () => void
  setHydrated: (value: boolean) => void
  setHasCheckedSession: (value: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isHydrated: false,
      hasCheckedSession: false,
      setSession: ({ user, accessToken, refreshToken }) =>
        set((state) => ({
          user,
          isAuthenticated: true,
          accessToken: accessToken ?? state.accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
        })),
      setTokens: ({ accessToken, refreshToken }) =>
        set((state) => ({
          accessToken: accessToken ?? state.accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
        })),
      clearSession: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),
      setHydrated: (value) => set({ isHydrated: value }),
      setHasCheckedSession: (value) => set({ hasCheckedSession: value }),
    }),
    {
      name: 'codesage-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    }
  )
)
