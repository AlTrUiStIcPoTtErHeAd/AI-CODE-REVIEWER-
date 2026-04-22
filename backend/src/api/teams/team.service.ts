import { prisma } from '../../config/prisma';
import { CreateTeamDto, InviteMemberDto } from './team.types';
import { AppError } from '../../middleware/error';
import crypto from 'crypto';

export const createTeam = async (userId: string, data: CreateTeamDto) => {
  return prisma.team.create({
    data: {
      name: data.name,
      members: {
        create: {
          userId,
          role: 'OWNER',
        },
      },
    },
  });
};

export const inviteMember = async (teamId: string, inviterId: string, data: InviteMemberDto) => {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: { members: true },
  });

  if (!team) throw new AppError('Team not found', 404);

  const inviter = team.members.find((m) => m.userId === inviterId);
  if (!inviter || (inviter.role !== 'OWNER' && inviter.role !== 'ADMIN')) {
    throw new AppError('Not authorized to invite members', 403);
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  return prisma.teamInvite.create({
    data: {
      email: data.email,
      teamId,
      role: data.role,
      token,
      expiresAt,
    },
  });
};

export const getTeamMembers = async (teamId: string) => {
  return prisma.teamMember.findMany({
    where: { teamId },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  });
};

export const removeMember = async (teamId: string, memberId: string, actorId: string) => {
  const [team, actor] = await Promise.all([
    prisma.team.findUnique({ where: { id: teamId }, include: { members: true } }),
    prisma.teamMember.findFirst({ where: { teamId, userId: actorId } }),
  ]);

  if (!team || !actor) throw new AppError('Context not found', 404);
  if (actor.role !== 'OWNER' && actor.role !== 'ADMIN') throw new AppError('Unauthorized', 403);

  return prisma.teamMember.delete({
    where: {
      teamId_userId: {
        teamId,
        userId: memberId,
      },
    },
  });
};
