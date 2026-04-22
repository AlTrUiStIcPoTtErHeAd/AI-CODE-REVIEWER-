'use client'

import { useMutation } from '@tanstack/react-query'
import { githubApi } from '@/src/lib/api/github.api'

export const useGithubAuthUrlMutation = () =>
  useMutation({
    mutationFn: githubApi.authUrl,
  })

export const useGithubConnectMutation = () =>
  useMutation({
    mutationFn: (code: string) => githubApi.connect(code),
  })
