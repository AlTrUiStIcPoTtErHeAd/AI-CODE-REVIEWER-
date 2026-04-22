'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { repositoriesApi } from '@/src/lib/api/repositories.api'

export const useRepositoriesQuery = () =>
  useQuery({
    queryKey: ['repositories'],
    queryFn: repositoriesApi.getAll,
  })

export const useConnectRepositoryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ githubUrl, visibility }: { githubUrl: string; visibility?: string }) =>
      repositoriesApi.connect(githubUrl, visibility),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['repositories'] }),
  })
}

export const useUploadRepositoryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: repositoriesApi.upload,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['repositories'] }),
  })
}

export const useDeleteRepositoryMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: repositoriesApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['repositories'] }),
  })
}
