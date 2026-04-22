import { Router } from 'express';
import { protect } from '../../middleware/auth.middleware';
import { restrictTo } from '../../middleware/role.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.get('/dashboard', protect, restrictTo(Role.ADMIN), (req, res) => {
  res.json({
    status: 'success',
    message: 'Welcome to the Admin Dashboard',
    data: {
      stats: { users: 150, projects: 450 },
    },
  });
});

export default router;
