import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as aiService from './aiDetection.service';

export const analyze = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await aiService.runAnalysis(req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { analysis } });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await aiService.getById(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { analysis } });
  } catch (error) {
    next(error);
  }
};

export const getSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await aiService.getById(req.params.id, req.user!.id);
    res.json({
      status: 'success',
      data: { summary: analysis.summary, classification: analysis.classification },
    });
  } catch (error) {
    next(error);
  }
};

export const getSections = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await aiService.getById(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { sections: analysis.sections } });
  } catch (error) {
    next(error);
  }
};

export const getScore = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analysis = await aiService.getById(req.params.id, req.user!.id);
    res.json({
      status: 'success',
      data: {
        humanPercentage: analysis.humanPercentage,
        aiPercentage: analysis.aiPercentage,
        overallScore: analysis.overallScore,
      },
    });
  } catch (error) {
    next(error);
  }
};
