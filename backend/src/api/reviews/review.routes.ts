import { Router } from 'express';
import * as reviewController from './review.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { generateReviewSchema, reviewPrSchema } from './review.validation';

const router = Router();

router.use(protect);

router.post('/generate', validate(generateReviewSchema), reviewController.generateReview);
router.post('/pr', validate(reviewPrSchema), reviewController.reviewPr);
router.get('/history', reviewController.getHistory);
router.get('/:id', reviewController.getReview);
router.get('/:id/summary', reviewController.getSummary);
router.get('/:id/scores', reviewController.getScores);
router.delete('/:id', reviewController.deleteReview);

export default router;
