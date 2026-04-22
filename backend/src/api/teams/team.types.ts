import { TeamRole } from '@prisma/client';

export interface CreateTeamDto {
  name: string;
}

export interface InviteMemberDto {
  email: string;
  role: TeamRole;
}
