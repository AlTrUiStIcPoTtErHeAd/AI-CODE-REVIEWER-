import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import * as reviewService from './review.service';

export const generateReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.generateReview(req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { review } });
  } catch (error) {
    next(error);
  }
};

export const reviewPr = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.reviewPullRequest(req.user!.id, req.body);
    res.status(201).json({ status: 'success', data: { review } });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const history = await reviewService.getHistory(req.user!.id);
    res.json({ status: 'success', data: { history } });
  } catch (error) {
    next(error);
  }
};

export const getReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.getById(req.params.id, req.user!.id);
    res.json({ status: 'success', data: { review } });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await reviewService.deleteReview(req.params.id, req.user!.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.getById(req.params.id, req.user!.id);
    res.json({
      status: 'success',
      data: { summary: review.summary, walkthrough: review.walkthrough, verdict: review.verdict },
    });
  } catch (error) {
    next(error);
  }
};

export const getScores = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const review = await reviewService.getById(req.params.id, req.user!.id);
    res.json({
      status: 'success',
      data: {
        overall: review.overallScore,
        quality: review.qualityScore,
        readability: review.readabilityScore,
        security: review.securityScore,
        maintainability: review.maintainabilityScore,
        bugProbability: review.bugProbability,
      },
    });
  } catch (error) {
    next(error);
  }
};
