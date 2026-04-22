import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as analyticsService from './analytics.service';

export const getDashboard = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getDashboardStats(req.user!.id);
    res.json({ status: 'success', data: { stats } });
  } catch (error) {
    next(error);
  }
};

export const getTrends = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { period = 'weekly' } = req.query;
    const trends = await analyticsService.getTrendAnalysis(req.user!.id, period as any);
    res.json({ status: 'success', data: { trends } });
  } catch (error) {
    next(error);
  }
};

export const getTeamAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const contributors = await analyticsService.getContributorPerformance(req.params.teamId);
    res.json({ status: 'success', data: { contributors } });
  } catch (error) {
    next(error);
  }
};
