import { Router } from 'express';
import * as securityController from './security.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { securityScanSchema } from './security.validation';

const router = Router();

router.use(protect);

router.post('/scan', validate(securityScanSchema), securityController.scan);
router.get('/report/:id', securityController.getReport);
router.get('/report/:id/issues', securityController.getIssues);
router.get('/report/:id/score', securityController.getScore);

export default router;
