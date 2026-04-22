'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/src/lib/api/auth.api'
import { useAuthStore } from '@/src/stores/auth.store'

export const useSessionQuery = () => {
  return useQuery({
    queryKey: ['auth', 'session'],
    queryFn: authApi.session,
    retry: false,
    staleTime: Infinity,
  })
}

export const useLoginMutation = () => {
  const queryClient = useQueryClient()
  const setSession = useAuthStore((s) => s.setSession)
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data)
      queryClient.invalidateQueries({ queryKey: ['auth', 'session'] })
    },
  })
}

export const useSignupMutation = () => useMutation({ mutationFn: authApi.signup })

export const useForgotPasswordMutation = () =>
  useMutation({
    mutationFn: (email: string) => authApi.forgotPassword(email),
  })

export const useResetPasswordMutation = () =>
  useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authApi.resetPassword(token, password),
  })

export const useLogoutMutation = () => {
  const queryClient = useQueryClient()
  const clearSession = useAuthStore((s) => s.clearSession)
  const refreshToken = useAuthStore((s) => s.refreshToken)
  return useMutation({
    mutationFn: () => authApi.logout(refreshToken),
    onSuccess: () => {
      clearSession()
      queryClient.clear()
    },
  })
}
