import { api } from '@/src/lib/api/axios'
import { ApiEnvelope } from '@/src/lib/api/types'

export interface TeamMember {
  userId: string
  role: string
  user: {
    id: string
    name: string | null
    email: string
    role?: string
  }
}

export const teamsApi = {
  create: async (name: string) => {
    const response = await api.post<ApiEnvelope<{ team: { id: string; name: string } }>>('/teams/create', {
      name,
    })
    return response.data.data.team
  },
  invite: async (teamId: string, email: string, role: 'ADMIN' | 'MEMBER' = 'MEMBER') => {
    const response = await api.post<ApiEnvelope<{ invite: any }>>(`/teams/${teamId}/invite`, { email, role })
    return response.data.data.invite
  },
  members: async (teamId: string) => {
    const response = await api.get<ApiEnvelope<{ members: TeamMember[] }>>(`/teams/${teamId}/members`)
    return response.data.data.members
  },
  removeMember: async (teamId: string, memberId: string) => {
    await api.delete(`/teams/${teamId}/members/${memberId}`)
  },
  // TODO: backend missing invite accept/decline endpoints by token.
}
