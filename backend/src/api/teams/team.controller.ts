import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as teamService from './team.service';

export const createTeam = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const team = await teamService.createTeam(req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { team } });
  } catch (error) {
    next(error);
  }
};

export const inviteMember = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const invite = await teamService.inviteMember(req.params.id, req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { invite } });
  } catch (error) {
    next(error);
  }
};

export const getMembers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const members = await teamService.getTeamMembers(req.params.id);
    res.json({ status: 'success', data: { members } });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await teamService.removeMember(req.params.id, req.params.memberId, req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
