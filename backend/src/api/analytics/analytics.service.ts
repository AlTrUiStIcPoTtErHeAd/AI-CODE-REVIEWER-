import { prisma } from '../../config/prisma';
import { DashboardStats, TrendData, ContributorPerformance } from './analytics.types';

export const getDashboardStats = async (userId: string): Promise<DashboardStats> => {
  const [repoCount, reviews, detections, securityReports] = await Promise.all([
    prisma.repository.count({ where: { userId } }),
    prisma.review.findMany({ where: { userId } }),
    prisma.aIDetection.findMany({ where: { userId } }),
    prisma.securityReport.findMany({ where: { userId } }),
  ]);

  const avgQuality =
    reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.qualityScore, 0) / reviews.length : 0;

  const avgSecurity =
    securityReports.length > 0
      ? securityReports.reduce((acc, r) => acc + r.overallScore, 0) / securityReports.length
      : 0;

  const avgAI =
    detections.length > 0
      ? detections.reduce((acc, d) => acc + d.overallScore, 0) / detections.length
      : 0;

  const totalIssues = reviews.reduce((acc, r) => acc + (r as any).issues?.length || 0, 0);

  return {
    totalRepositories: repoCount,
    totalReviews: reviews.length,
    averageQualityScore: avgQuality,
    averageSecurityScore: avgSecurity,
    averageAIDependencyScore: avgAI,
    totalIssuesFound: totalIssues,
  };
};

export const getTrendAnalysis = async (
  userId: string,
  _period: 'weekly' | 'monthly',
): Promise<TrendData[]> => {
  // Simplified logic for brevity: grouping by date
  // In production, use database specific date_trunc or similar
  const reviews = await prisma.review.findMany({
    where: { userId },
    orderBy: { createdAt: 'asc' },
  });

  const trends: Record<string, { count: number; totalScore: number }> = {};

  reviews.forEach((r) => {
    const date = r.createdAt.toISOString().split('T')[0];
    if (!trends[date]) {
      trends[date] = { count: 0, totalScore: 0 };
    }
    trends[date].count++;
    trends[date].totalScore += r.overallScore;
  });

  return Object.entries(trends).map(([date, data]) => ({
    date,
    count: data.count,
    averageScore: data.totalScore / data.count,
  }));
};

export const getContributorPerformance = async (
  teamId: string,
): Promise<ContributorPerformance[]> => {
  const members = await prisma.teamMember.findMany({
    where: { teamId },
    include: { user: { include: { reviews: true } } },
  });

  return members.map((m) => {
    const reviews = m.user.reviews;
    const avg =
      reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.overallScore, 0) / reviews.length : 0;

    return {
      userId: m.user.id,
      name: m.user.name || m.user.email,
      reviewsCount: reviews.length,
      averageScore: avg,
    };
  });
};
