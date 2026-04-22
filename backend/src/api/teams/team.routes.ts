import { Router } from 'express';
import * as teamController from './team.controller';
import { protect } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate';
import { createTeamSchema, inviteMemberSchema } from './team.validation';

const router = Router();

router.use(protect);

router.post('/create', validate(createTeamSchema), teamController.createTeam);
router.post('/:id/invite', validate(inviteMemberSchema), teamController.inviteMember);
router.get('/:id/members', teamController.getMembers);
router.delete('/:id/members/:memberId', teamController.removeMember);

export default router;
