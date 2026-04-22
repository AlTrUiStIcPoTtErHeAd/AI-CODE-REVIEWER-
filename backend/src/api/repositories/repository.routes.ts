import { Router } from 'express';
import * as repositoryController from './repository.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { upload } from '../../utils/upload';
import {
  connectGitHubSchema,
  updateVisibilitySchema,
  updateTagsSchema,
} from './repository.validation';

const router = Router();

router.use(protect);

router.get('/', repositoryController.getRepositories);
router.get('/search', repositoryController.searchRepositories);
router.get('/:id', repositoryController.getRepository);
router.get('/:id/files', repositoryController.getFiles);
router.get('/:id/branches', repositoryController.getBranches);
router.get('/:id/commits', repositoryController.getCommits);

router.post('/upload', upload.single('repository'), repositoryController.uploadZip);
router.post('/connect', validate(connectGitHubSchema), repositoryController.connectGitHub);

router.patch(
  '/:id/visibility',
  validate(updateVisibilitySchema),
  repositoryController.updateVisibility,
);
router.patch('/:id/tags', validate(updateTagsSchema), repositoryController.updateTags);

router.delete('/:id', repositoryController.deleteRepository);

export default router;
