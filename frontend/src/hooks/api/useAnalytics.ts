'use client'

import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/src/lib/api/analytics.api'

export const useDashboardAnalyticsQuery = () =>
  useQuery({
    queryKey: ['analytics', 'dashboard'],
    queryFn: analyticsApi.dashboard,
  })

export const useAnalyticsTrendsQuery = (period: 'weekly' | 'monthly' = 'weekly') =>
  useQuery({
    queryKey: ['analytics', 'trends', period],
    queryFn: () => analyticsApi.trends(period),
  })

export const useTeamAnalyticsQuery = (teamId?: string) =>
  useQuery({
    queryKey: ['analytics', 'team', teamId],
    queryFn: () => analyticsApi.team(teamId as string),
    enabled: Boolean(teamId),
  })
