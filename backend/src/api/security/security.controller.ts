import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as securityService from './security.service';

export const scan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await securityService.runScan(req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { report } });
  } catch (error) {
    next(error);
  }
};

export const getReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await securityService.getReport(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { report } });
  } catch (error) {
    next(error);
  }
};

export const getIssues = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await securityService.getReport(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { issues: report.issues } });
  } catch (error) {
    next(error);
  }
};

export const getScore = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await securityService.getReport(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { score: report.overallScore } });
  } catch (error) {
    next(error);
  }
};
