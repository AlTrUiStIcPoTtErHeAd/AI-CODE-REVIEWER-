import { Router } from 'express';
import * as aiController from './aiDetection.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { aiDetectionSchema } from './aiDetection.validation';

const router = Router();

router.use(protect);

router.post('/analyze', validate(aiDetectionSchema), aiController.analyze);
router.get('/:id', aiController.getById);
router.get('/:id/summary', aiController.getSummary);
router.get('/:id/sections', aiController.getSections);
router.get('/:id/score', aiController.getScore);

export default router;
