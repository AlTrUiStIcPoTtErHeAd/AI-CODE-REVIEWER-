import { Router } from 'express';
import * as analyticsController from './analytics.controller';
import { protect } from '../../middleware/auth.middleware';

import * as exportController from './export.controller';

const router = Router();

router.use(protect);

router.get('/dashboard', analyticsController.getDashboard);
router.get('/trends', analyticsController.getTrends);
router.get('/team/:teamId', analyticsController.getTeamAnalytics);

// Exports
router.get('/review/:id/pdf', exportController.exportReviewPDF);
router.get('/review/:id/csv', exportController.exportReviewCSV);

export default router;
