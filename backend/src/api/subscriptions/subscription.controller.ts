import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as subService from './subscription.service';

export const getCurrent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const subscription = await subService.getSubscription(req.user!.id);
    res.json({ status: 'success', data: { subscription } });
  } catch (error) {
    next(error);
  }
};

export const upgrade = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { plan } = req.body;
    const subscription = await subService.upgradeSubscription(req.user!.id, plan);
    res.json({ status: 'success', data: { subscription } });
  } catch (error) {
    next(error);
  }
};

export const getUsage = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sub = await subService.getSubscription(req.user!.id);
    res.json({
      status: 'success',
      data: {
        reviewsUsed: sub.reviewsUsed,
        reposUsed: sub.reposUsed,
      },
    });
  } catch (error) {
    next(error);
  }
};
