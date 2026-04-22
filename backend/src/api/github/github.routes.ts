import { Router } from 'express';
import * as githubController from './github.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { connectGitHubSchema } from './github.validation';

const router = Router();

// Public webhook route
router.post('/webhook', githubController.webhook);

// OAuth routes
router.get('/auth', protect, githubController.getAuthUrl);
router.get('/callback', githubController.callback);
router.post('/connect', protect, validate(connectGitHubSchema), githubController.connect);

export default router;
