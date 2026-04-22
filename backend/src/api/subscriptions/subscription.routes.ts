import { Router } from 'express';
import * as subController from './subscription.controller';
import { protect } from '../../middleware/auth.middleware';

const router = Router();

router.use(protect);

router.get('/current', subController.getCurrent);
router.post('/upgrade', subController.upgrade);
router.get('/usage', subController.getUsage);

export default router;
