import { prisma } from '../../config/prisma';
import { AppError } from '../../middleware/error';
import { SubscriptionPlan } from '@prisma/client';

export const getSubscription = async (userId: string) => {
  let sub = await prisma.subscription.findUnique({ where: { userId } });
  if (!sub) {
    sub = await prisma.subscription.create({
      data: { userId, plan: 'FREE' },
    });
  }
  return sub;
};

export const upgradeSubscription = async (userId: string, plan: SubscriptionPlan) => {
  // Integration with Polar/Stripe would go here
  // For this version, we update the DB directly
  return prisma.subscription.update({
    where: { userId },
    data: { plan, updatedAt: new Date() },
  });
};

export const checkLimits = async (userId: string, type: 'review' | 'repo') => {
  const sub = await getSubscription(userId);
  const limits = {
    FREE: { reviews: 5, repos: 2 },
    PRO: { reviews: 100, repos: 20 },
    ENTERPRISE: { reviews: 1000, repos: 200 },
  };

  const currentPlan = sub.plan as SubscriptionPlan;
  const currentLimits = limits[currentPlan];

  if (type === 'review' && sub.reviewsUsed >= currentLimits.reviews) {
    throw new AppError('Review limit reached for your current plan', 403);
  }

  if (type === 'repo' && sub.reposUsed >= currentLimits.repos) {
    throw new AppError('Repository limit reached for your current plan', 403);
  }

  return true;
};
