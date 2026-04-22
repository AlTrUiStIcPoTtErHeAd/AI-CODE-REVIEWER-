'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { teamsApi } from '@/src/lib/api/teams.api'

export const useTeamMembersQuery = (teamId?: string) =>
  useQuery({
    queryKey: ['teams', teamId, 'members'],
    queryFn: () => teamsApi.members(teamId as string),
    enabled: Boolean(teamId),
  })

export const useCreateTeamMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (name: string) => teamsApi.create(name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teams'] }),
  })
}

export const useInviteMemberMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ teamId, email }: { teamId: string; email: string }) => teamsApi.invite(teamId, email),
    onSuccess: (_, variables) =>
      queryClient.invalidateQueries({ queryKey: ['teams', variables.teamId, 'members'] }),
  })
}
