'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { reviewsApi } from '@/src/lib/api/reviews.api'

export const useReviewHistoryQuery = () =>
  useQuery({
    queryKey: ['reviews', 'history'],
    queryFn: reviewsApi.getHistory,
  })

export const useGenerateReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reviewsApi.generate,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews', 'history'] }),
  })
}

export const useGeneratePrReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reviewsApi.reviewPr,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reviews', 'history'] }),
  })
}

export const useReviewByIdQuery = (id?: string) =>
  useQuery({
    queryKey: ['reviews', id],
    queryFn: () => reviewsApi.getById(id as string),
    enabled: Boolean(id),
  })
